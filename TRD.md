# Image Service — Technical Requirements Document

## 1. Project Overview

### 1.1 Purpose

Image Service is a web application for uploading, organizing, and serving images. Users can store images in a folder hierarchy, tag them with light or dark themes, and obtain shareable, CDN-ready URLs for use in other applications.

### 1.2 Scope

- Image upload and storage (server-side, via AWS S3)
- Folder-based organization
- Path-based image serving with theme support
- File manager UI with grid/list views
- Copy URL with visual feedback
- Light/dark mode for the application UI

### 1.3 Target Users

- Content creators and developers who need to manage and serve images
- Teams that require organized image storage with shareable URLs

---

## 2. Functional Requirements

### 2.1 File Upload

| ID | Requirement | Priority |
|---|---|---|
| FR-1.1 | The system SHALL allow users to upload image files (image/* MIME types). | Must |
| FR-1.2 | The system SHALL require users to select a theme (light or dark) for each uploaded image at upload time. | Must |
| FR-1.3 | The system SHALL allow users to optionally rename the file before upload. | Must |
| FR-1.4 | The system SHALL allow uploads to the root level or into any existing folder. | Must |
| FR-1.5 | The system SHALL display upload status (uploading, success, error) to the user. | Must |
| FR-1.6 | The system SHALL allow only image MIME types (image/*). Non-image uploads SHALL show an error toast: "Unsupported type". | Must |
| FR-1.7 | The system SHALL allow a maximum of two files per folder (either both themes or one theme). | Must |
| FR-1.8 | When a folder already has two files and the user attempts to upload, the system SHALL prompt: "There are already two images in this folder. What would you like to do?" with options to replace one or cancel. | Must |
| FR-1.9 | When the user uploads a file with the same theme as an existing file in the folder, the system SHALL ask: "Replace the existing image with the new one?" | Must |
| FR-1.10 | When uploading the second image to a folder (that has one file), the default file name SHALL be the same as the first image's name. | Must |

### 2.2 Folder Management

| ID | Requirement | Priority |
|---|---|---|
| FR-2.1 | The system SHALL allow users to create folders at the root level or within any existing folder. | Must |
| FR-2.2 | The system SHALL require a folder name when creating a folder. | Must |
| FR-2.3 | The system SHALL allow users to navigate into folders by clicking on them. | Must |
| FR-2.4 | The system SHALL display a breadcrumb path showing the current folder location. | Must |
| FR-2.5 | The system SHALL allow users to navigate to the root or any ancestor folder via the breadcrumb. | Must |
| FR-2.6 | The system SHALL prevent duplicate folder names within the same parent. | Must |

### 2.3 File Display & Organization

| ID | Requirement | Priority |
|---|---|---|
| FR-3.1 | The system SHALL display folders and files in separate sections (Folders first, then Files). | Must |
| FR-3.2 | The system SHALL support both grid view and list view for folders and files. | Must |
| FR-3.3 | In grid view, folders SHALL display a folder icon; files SHALL display an image thumbnail. | Must |
| FR-3.4 | In list view, folders and files SHALL display as horizontal rows with icon, name, and actions. | Must |
| FR-3.5 | The system SHALL display a theme badge (light/dark) on each file card. | Must |
| FR-3.6 | The system SHALL display file metadata (extension, size) on file cards in grid view. | Must |

### 2.4 Image Serving & URLs

| ID | Requirement | Priority |
|---|---|---|
| FR-4.1 | The system SHALL serve images via path-based URLs (e.g., `/images/light/folder/photo.jpg`). | Must |
| FR-4.2 | The system SHALL support theme in the URL path: `light` or `dark` as the first segment. | Must |
| FR-4.3 | The system SHALL default to `light` theme when theme is omitted from the URL. | Must |
| FR-4.4 | The system SHALL allow users to copy the full image URL (including origin) to the clipboard. | Must |
| FR-4.5 | The system SHALL provide clear visual feedback when a URL is copied (checkmark, green styling, "Copied!" text). | Must |
| FR-4.6 | The system SHALL set cache headers on image responses (e.g., `Cache-Control: public, max-age=31536000, immutable`). | Must |

### 2.5 Detail Panels

| ID | Requirement | Priority |
|---|---|---|
| FR-5.1 | The system SHALL display an image detail panel when a user clicks on an image. | Must |
| FR-5.2 | The image detail panel SHALL show: preview, name, dimensions, size, format, theme, path, and copy URL. | Must |
| FR-5.3 | The system SHALL display a folder detail panel when viewing a folder (and no image is selected). | Must |
| FR-5.4 | The folder detail panel SHALL show: file count, subfolder count, created/modified dates, copy folder URL. | Must |
| FR-5.5 | Detail panels SHALL be dismissible via X button or Escape key. | Must |
| FR-5.6 | Detail panels SHALL not cover the main content area in a way that hides the toolbar. | Must |

### 2.6 Delete

| ID | Requirement | Priority |
|---|---|---|
| FR-6.1 | The system SHALL allow users to delete files and folders. | Must |
| FR-6.2 | The system SHALL require confirmation before deleting (e.g., "Delete X? This cannot be undone."). | Must |
| FR-6.3 | Deleting a folder SHALL recursively delete all files and subfolders within it. | Must |
| FR-6.4 | Deleting SHALL remove the file from S3 and the record from the database. | Must |

### 2.7 Navigation & Layout

| ID | Requirement | Priority |
|---|---|---|
| FR-7.1 | The system SHALL provide a global header with: branding, Home link, Upload link, and theme toggle. | Must |
| FR-7.2 | The system SHALL use URL-based navigation for folders (`/upload?folderId=...`). | Must |
| FR-7.3 | The system SHALL support browser back/forward for folder navigation. | Must |
| FR-7.4 | The system SHALL allow sharing direct links to folders. | Must |
| FR-7.5 | When the detail sheet is closed, the content area SHALL be centered. | Must |
| FR-7.6 | When the detail sheet is open, the content area SHALL shift left so the toolbar (Upload, view toggle) remains visible. | Must |
| FR-7.7 | The transition between centered and left-aligned layout SHALL be smooth (e.g., 300ms). | Must |

### 2.8 Application UI

| ID | Requirement | Priority |
|---|---|---|
| FR-8.1 | The system SHALL support light and dark mode for the application UI. | Must |
| FR-8.2 | The system SHALL persist the user's preference (light/dark) in localStorage. | Must |
| FR-8.3 | The system SHALL provide a Home page with upload and browse options. | Must |
| FR-8.4 | The system SHALL provide an About page. | Must |

---

## 3. Non-Functional Requirements

### 3.1 Security

| ID | Requirement | Priority |
|---|---|---|
| NFR-1.1 | The S3 bucket SHALL remain private; images SHALL be served only through the application server. | Must |
| NFR-1.2 | AWS credentials and database credentials SHALL NOT be exposed to the client. | Must |
| NFR-1.3 | Secrets SHALL be stored in environment variables (`.env`), not committed to version control. | Must |

### 3.2 Performance

| ID | Requirement | Priority |
|---|---|---|
| NFR-2.1 | Image serving SHALL support caching via appropriate HTTP headers. | Must |
| NFR-2.2 | The system SHALL use lazy loading for images in the file manager (e.g., `loading="lazy"`). | Must |

### 3.3 Usability

| ID | Requirement | Priority |
|---|---|---|
| NFR-3.1 | The system SHALL provide clear feedback for all user actions (upload, copy, delete). | Must |
| NFR-3.2 | The system SHALL be responsive and usable on desktop and tablet viewports. | Must |
| NFR-3.3 | The system SHALL use accessible patterns (e.g., keyboard support for Escape to close panels). | Should |

### 3.4 Data Integrity

| ID | Requirement | Priority |
|---|---|---|
| NFR-4.1 | The system SHALL maintain referential integrity between folders and files (e.g., cascade delete). | Must |
| NFR-4.2 | The system SHALL enforce uniqueness constraints on file/folder names within the same parent. | Must |

---

## 4. User Flows

### 4.1 Upload Flow

1. User navigates to Home or Upload page.
2. User clicks **Upload** → selects **File** or **Folder**.
3. **File:** User selects file from picker → UploadModal shows (name, theme) → user confirms → file uploads.
4. **Folder:** User enters folder name in modal → confirms → folder is created.
5. UI refreshes to show the new item.

### 4.2 Browse & View Flow

1. User navigates to `/upload`.
2. User sees folders and files in grid or list view.
3. User clicks a folder → navigates into it; breadcrumb updates.
4. User clicks a file → image detail panel opens on the right.
5. User can copy URL, view metadata, or delete.

### 4.3 Copy URL Flow

1. User clicks **Copy URL** or **Copy link** on a file or folder.
2. Full URL is copied to clipboard.
3. Button shows checkmark + "Copied!" with green styling for 2.5 seconds.
4. User can paste the URL elsewhere (e.g., in HTML, Markdown, another app).

---

## 5. Acceptance Criteria

### 5.1 Upload

- [ ] User can upload an image from Home or Upload page.
- [ ] User can select light or dark theme before upload.
- [ ] Upload succeeds and file appears in the correct folder.
- [ ] Upload failure shows an error message.
- [ ] Duplicate filename + theme in same folder is rejected.

### 5.2 Folders

- [ ] User can create folders at root or inside any folder.
- [ ] User can navigate into folders and see breadcrumb.
- [ ] User can navigate to root or any ancestor via breadcrumb.
- [ ] Deleting a folder removes all contents recursively.

### 5.3 Image Serving

- [ ] URL `/images/light/folder/photo.jpg` returns the image.
- [ ] URL without theme defaults to light.
- [ ] Copied URL works when pasted in `<img src="...">` or elsewhere.

### 5.4 UI

- [ ] Grid and list views work for both folders and files.
- [ ] Detail panels open when clicking file/folder; close via X or Escape.
- [ ] Content centers when no panel; shifts left when panel opens.
- [ ] Copy URL shows clear feedback (checkmark, green, "Copied!").

---

## 6. Out of Scope / Future Considerations

| Item | Notes |
|---|---|
| Authentication | No user accounts; single-tenant or assumed auth. |
| Multi-tenancy | No support for multiple organizations or workspaces. |
| Image editing | No crop, resize, or filters. |
| Custom metadata | UI placeholder exists; not implemented. |
| Search | No search by filename or metadata. |
| Bulk operations | No multi-select or bulk delete. |
| Presigned URLs | Server-side upload only; no direct-to-S3 presigned upload. |
| Video/audio | Image files only; no video or audio support. |

---

## 7. Glossary

| Term | Definition |
|---|---|
| **Theme** | Light or dark variant of an image. Used for serving different versions based on context (e.g., dark mode vs light mode). |
| **CDN-ready URL** | A stable, shareable URL that can be used directly in `<img>` tags, cached by CDNs, and does not require authentication. |
| **Path-based URL** | URL format where the path reflects the folder structure (e.g., `/images/light/icons/logo.png`). |
| **Detail sheet** | A right-side panel (not a modal) that shows details for a selected item. |

---

## 8. References

- [ARCHITECTURE.md](./ARCHITECTURE.md) — Technical architecture and implementation details
- [AWS_S3_SETUP_PLAN.md](./AWS_S3_SETUP_PLAN.md) — S3 and IAM setup instructions
