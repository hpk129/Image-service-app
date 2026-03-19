# Image Service — Architecture

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TanStack Start + TailwindCSS |
| Server Functions | TanStack Start `createServerFn` |
| Database | PostgreSQL 16 (local via Homebrew) |
| ORM | Prisma v7 |
| File Storage | AWS S3 (server-side upload via AWS SDK) |
| Build Tool | Vite |

---

## Project Structure

```
imgserviceapp/
├── prisma/
│   ├── schema.prisma          # Database schema (Node model)
│   └── migrations/            # SQL migration files
├── generated/
│   └── prisma/                # Auto-generated Prisma client
├── src/
│   ├── lib/
│   │   ├── db.ts              # Prisma client singleton
│   │   └── s3.ts              # S3 client + upload/download/delete helpers
│   ├── server/
│   │   ├── nodes.ts           # Server functions (backend logic)
│   │   ├── types.ts           # NodeItem, FolderDetails, Breadcrumb types
│   │   └── utils/
│   │       └── node-helpers.ts # buildFolderPath, collectFileDescendants
│   ├── routes/
│   │   ├── __root.tsx         # Root layout (Header + children)
│   │   ├── index.tsx          # Home page
│   │   ├── about.tsx          # About page
│   │   ├── upload.tsx         # File manager (upload, folders, files, detail sheets)
│   │   └── images/
│   │       └── $.ts           # Splat route — serves images by path
│   ├── components/
│   │   ├── Header.tsx         # Navbar (branding, Home, Upload, ThemeToggle)
│   │   ├── BreadcrumbNav.tsx  # Home icon + folder path breadcrumbs
│   │   ├── UploadDropdown.tsx # Upload button (File | Folder options)
│   │   ├── UploadModal.tsx    # File upload modal (name, theme)
│   │   ├── FolderCreateModal.tsx # New folder modal
│   │   ├── FileCard.tsx       # File/image card (grid + list view)
│   │   ├── FolderCard.tsx     # Folder card (grid + list view)
│   │   ├── ViewToggle.tsx     # Grid/list view switcher
│   │   ├── ImageDetailSheet.tsx   # Right-side panel for image details
│   │   ├── FolderDetailSheet.tsx  # Right-side panel for folder details
│   │   ├── ThemeToggle.tsx    # Light/dark mode toggle
│   │   └── Footer.tsx         # Site footer
│   ├── hooks/
│   │   └── useUpload.ts      # Upload flow (file select, confirm, status)
│   ├── router.tsx
│   └── styles.css
├── .env                       # Secrets (DB URL, AWS keys) — NOT in git
├── prisma.config.ts           # Prisma v7 config
├── vite.config.ts
└── package.json
```

---

## Database Schema

```mermaid
erDiagram
    Node {
        String id PK "UUID"
        String name "file or folder name"
        NodeType type "file | folder"
        String parentId FK "nullable — null = root level"
        BigInt sizeBytes "nullable — only for files"
        String mimeType "nullable — only for files"
        String storageKey "nullable — S3 object key"
        String theme "light or dark (default light)"
        Int depth "0 = root level"
        DateTime createdAt
        DateTime updatedAt
        DateTime deletedAt "nullable — soft delete"
    }

    Node ||--o{ Node : "parent has children"
```

The `Node` model uses a **self-referencing relation** — each node can have a `parent` (another node) and `children` (other nodes). This creates a tree structure for folders and files, like a file system.

The **unique constraint** `@@unique([name, parentId, theme])` prevents uploading the same filename with the same theme to the same folder, while allowing light + dark variants of the same file. Folders always use `"light"` as their theme.

---

## File Upload Flow

### Overview

Files are uploaded **through the server**. The browser sends the file to a server function, which uploads it to S3 and saves metadata to PostgreSQL.

```mermaid
sequenceDiagram
    participant Browser
    participant Server as TanStack Server
    participant S3 as AWS S3
    participant DB as PostgreSQL

    Browser->>Server: 1. Send file via FormData
    Server->>S3: 2. Upload file bytes to S3 (PutObject)
    S3-->>Server: 3. Upload confirmed
    Server->>DB: 4. Save Node record (name, storageKey, etc.)
    DB-->>Server: 5. Node created
    Server-->>Browser: 6. Return { nodeId, name, storageKey }
```

### Step-by-Step Detail

**Phase 1 — User picks a file** (`routes/upload.tsx` → `UploadDropdown` → `UploadModal`)
```
User opens /upload → clicks Upload dropdown → File → file picker opens → selects "cat.jpg"
→ UploadModal shows (name, theme) → user confirms
```

**Phase 2 — Browser sends file to server** (`hooks/useUpload.ts` → `server/nodes.ts`)
```
1. Wrap file in FormData
2. Call: uploadFile({ data: formData })
3. File is sent to the server via createServerFn
```

**Phase 3 — Server uploads to S3 + saves to DB** (`server/nodes.ts` → `lib/s3.ts` + `lib/db.ts`)
```
1. Extract file + theme from FormData
2. Build path-based storage key → "light/Vacation/Day2/beach.jpg"
3. Convert file to bytes (Uint8Array)
4. s3.ts → uploadToS3(key, bytes, contentType) → sends to S3
5. db.ts → prisma.node.create({ name, type: "file", storageKey, theme, ... })
6. Return { nodeId, name, storageKey } to browser
```

**Phase 4 — Success** (`hooks/useUpload.ts`)
```
router.invalidate() → loader re-runs → fetches nodes + image data → UI updates
```

### Which File Does What

| File | Runs On | Responsibility |
|---|---|---|
| `src/lib/db.ts` | Server | Prisma client singleton — talks to PostgreSQL |
| `src/lib/s3.ts` | Server | S3 client — upload (`PutObject`), download (`GetObject`), delete (`DeleteObject`) |
| `src/server/nodes.ts` | Server | Business logic — all server functions (see list below) |
| `src/routes/upload.tsx` | Browser + Server | File manager UI + route loader (toolbar, folders, files, detail sheets) |
| `src/routes/images/$.ts` | Server | Splat API route — serves images by path (e.g., `/images/light/icons/logo.png`) |
| `src/hooks/useUpload.ts` | Browser | Upload flow: file select, FormData, `uploadFile` call, status, `router.invalidate()` |
| `src/routes/__root.tsx` | Browser | Root layout: Header, theme init script, children. No devtools in production. |

### Server Functions (`src/server/nodes.ts`)

| Function | Method | Purpose |
|---|---|---|
| `uploadFile` | POST | Receives FormData with file + theme, uploads to S3 with path-based key, saves Node to DB |
| `getNodesByParent` | GET | Lists all nodes (files + folders) inside a given parent folder |
| `createFolder` | POST | Creates a new folder Node under a given parent |
| `deleteNode` | POST | Deletes a file/folder from S3 and DB (recursively for folders) |
| `getNodePath` | GET | Builds breadcrumb path by walking up the parent chain |
| `getFolderDetails` | GET | Returns folder metadata (file count, subfolder count, dates) |
| `resolvePathToNode` | (helper) | Walks the folder tree by path segments + theme to find a file node |

### Data Journey

```
File picker → browser has the file
    ↓
FormData → sent to server function
    ↓
Server → reads file bytes, uploads to S3
    ↓
Server → saves metadata to PostgreSQL
    ↓
Done — file is in S3, metadata is in PostgreSQL
```

---

## Image Display Flow

Images are served via **path-based URLs** through a splat route (`/images/$`). The S3 bucket stays private — the server proxies all requests.

```
/images/Vacation/Day2/beach.jpg        → theme="light" (default), path=Vacation/Day2/beach.jpg
/images/light/Vacation/Day2/beach.jpg  → theme="light", path=Vacation/Day2/beach.jpg
/images/dark/Vacation/Day2/beach.jpg   → theme="dark",  path=Vacation/Day2/beach.jpg
```

```mermaid
sequenceDiagram
    participant Browser
    participant SplatRoute as images/$.ts
    participant DB as PostgreSQL
    participant S3 as AWS S3

    Browser->>SplatRoute: 1. GET /images/dark/icons/logo.png
    SplatRoute->>SplatRoute: 2. Parse theme="dark", path=["icons","logo.png"]
    SplatRoute->>DB: 3. Walk folder tree (resolvePathToNode)
    DB-->>SplatRoute: 4. Return Node with storageKey
    SplatRoute->>S3: 5. GetObject(storageKey)
    S3-->>SplatRoute: 6. Return image bytes
    SplatRoute-->>Browser: 7. Return raw bytes + Content-Type header
    Note over Browser: 8. img src="/images/dark/icons/logo.png" renders
```

This means:
- S3 bucket stays private (no public access needed)
- AWS credentials never reach the browser
- URLs are human-readable and match the logical folder structure
- The `<img>` tag uses `/images/...` paths directly (no base64 encoding needed)

---

## Folder Navigation

The upload page uses **URL-based state** via TanStack Router search params for folder navigation.

```
/upload                        → shows root-level files and folders
/upload?folderId=abc123        → shows contents of folder abc123
```

```mermaid
flowchart TD
    URL["URL: /upload?folderId=abc"] --> Loader["Route loader runs"]
    Loader --> Parallel["Parallel fetch"]
    Parallel --> Nodes["getNodesByParent(abc)"]
    Parallel --> Breadcrumbs["getNodePath(abc)"]
    Nodes --> Render["Render folders + files"]
    Breadcrumbs --> Render
    Render --> Click{"User clicks folder"}
    Click --> Navigate["navigate({ search: { folderId: newId } })"]
    Navigate --> URL
```

Benefits of URL-based navigation over `useState`:
- Shareable links (send someone a direct link to a folder)
- Browser back/forward works naturally
- TanStack Router handles caching and re-fetching automatically

---

## File Manager UI

The upload page (`/upload`) provides a Google Drive–style file manager with the following layout and behavior.

### Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│ Header (branding | Home | Upload | Theme toggle)                  │
├─────────────────────────────────────────────────────────────────┤
│ Toolbar (breadcrumbs | Upload dropdown | Grid/list toggle)      │
├─────────────────────────────────────────────────────────────────┤
│ Content area                                                     │
│   Folders section (grid or list)                                │
│   Files section (grid or list)                                  │
├─────────────────────────────────────────────────────────────────┤
│ [Optional] Detail side sheet (image or folder)                   │
└─────────────────────────────────────────────────────────────────┘
```

### Key UI Behaviors

| Feature | Description |
|---|---|
| **Toolbar** | Sticky below header. Breadcrumb nav (home icon + path), Upload dropdown (File \| Folder), View toggle (grid/list). Shifts left when detail sheet opens so buttons stay visible. |
| **Content alignment** | When no detail sheet is open, content is centered. When sheet opens, content shifts left with smooth transition (`duration-300`). |
| **Detail sheets** | Right-side panels (not modals). `ImageDetailSheet` for file details (preview, metadata, copy URL, delete). `FolderDetailSheet` for current folder (counts, dates, copy link, delete). Both close via X or Escape. |
| **Copy URL feedback** | When URL is copied, button shows checkmark icon + "Copied!" with green styling for 2.5 seconds. |
| **Grid/List view** | Applies to both folders and files. Grid: cards with icon/thumbnail on top, name below. List: horizontal rows. |

### Upload Flow (UI)

1. User clicks **Upload** → dropdown: **File** \| **Folder**
2. **File**: file picker opens → `UploadModal` (name, theme) → confirm → `uploadFile` server fn
3. **Folder**: `FolderCreateModal` (name) → confirm → `createFolder` server fn
4. `useUpload` hook manages pending file, status, and `router.invalidate()` on success

### Component Responsibilities

| Component | Purpose |
|---|---|
| `BreadcrumbNav` | Home icon + folder path. Click to navigate to root or any ancestor folder. |
| `UploadDropdown` | Portal-based dropdown so menu isn't clipped. Triggers file input or folder modal. |
| `FileCard` | Displays file (thumbnail, name, theme badge, copy URL, delete). Grid: 4:3 aspect. List: horizontal row. |
| `FolderCard` | Displays folder (icon, name, delete). Grid: folder icon in 4:3 area. List: horizontal row. |
| `ImageDetailSheet` | Tabs: Summary (dimensions, size, format, theme, path, copy URL) \| Custom metadata. Delete in footer. |
| `FolderDetailSheet` | File count, subfolder count, created/modified dates, copy folder URL, delete. |

---

## Key Concepts

### Server-Side Upload

The file travels: **Browser → Server → S3**. The server receives the full file, then uses the AWS SDK (`PutObjectCommand`) to upload it to S3. This approach is used when:
- Your org has an existing API pattern that requires server-side uploads
- You need to process/validate files before storing them
- You want full control over the upload pipeline

### Prisma Client Singleton

We create a single `PrismaClient` instance and reuse it everywhere to avoid exhausting database connections during development hot reloads. Stored on `globalThis` so it survives module re-evaluation.

### Server Functions (`createServerFn`)

TanStack Start's `createServerFn` lets you write functions that look like normal JavaScript but run exclusively on the server. The browser calls them like regular async functions, but the code (and secrets like DB credentials, AWS keys) never reaches the client. These act as the **controller layer** (similar to controllers in MVC frameworks like Express or NestJS).

### Path-Based Image Serving

Instead of exposing S3 URLs directly (which would require making the bucket public), images are served through a splat route at `/images/*`. The route parses the URL path, resolves it to a database node via folder-tree traversal, and streams the image bytes from S3. This keeps the S3 bucket fully private while providing human-readable, shareable URLs.

### Themes (Light / Dark)

Each file has a `theme` field (`"light"` or `"dark"`, default `"light"`). The theme is:
- Selected by the user at upload time via a dropdown
- Stored in the database and reflected in the S3 key (e.g., `dark/icons/logo.png`)
- Used in image URLs (e.g., `/images/dark/icons/logo.png`); omitting the theme defaults to `"light"`
- Displayed as a badge on each file card in the UI

### S3 Key Structure

S3 object keys mirror the logical folder structure. For root-level files: `theme/filename`. For nested files: `folder-path/theme/filename`.

```
Root:    <theme>/<filename>
Nested:  <folder-path>/<theme>/<filename>

Examples:
  light/logo.png
  dark/logo.png
  Vacation/Day2/light/beach.jpg
  icons/dark/logo.png
```

### Delete Flow

Deleting a **file** removes it from S3 (`DeleteObject`) and deletes the DB record. Deleting a **folder** recursively collects all descendant files, deletes each from S3, then deletes the folder (Prisma cascade handles DB children).

---

## Environment Variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `AWS_REGION` | AWS region where S3 bucket lives |
| `AWS_ACCESS_KEY_ID` | IAM user access key |
| `AWS_SECRET_ACCESS_KEY` | IAM user secret key |
| `S3_BUCKET_NAME` | Name of the S3 bucket |

All stored in `.env`, loaded via `dotenv`. Never committed to git.

### Required IAM Permissions

The IAM user (`ixi-image-service-app`) needs the following S3 actions:

| Action | Purpose |
|---|---|
| `s3:PutObject` | Upload files to S3 |
| `s3:GetObject` | Download files from S3 (for image serving) |
| `s3:DeleteObject` | Delete files from S3 |

These are granted via a customer managed IAM policy scoped to `arn:aws:s3:::ixi-image-service/*`.
