# AWS S3 Presigned Upload Setup

## How Presigned Uploads Work

```mermaid
sequenceDiagram
    participant Browser
    participant TanStackServer as TanStack Server
    participant S3 as AWS S3

    Browser->>TanStackServer: "I want to upload a file"
    TanStackServer->>S3: Generate presigned PUT URL
    S3-->>TanStackServer: Presigned URL (valid ~15 min)
    TanStackServer-->>Browser: Return presigned URL
    Browser->>S3: Upload file directly to S3 using the URL
    S3-->>Browser: Upload complete
    Browser->>TanStackServer: "Upload done, save metadata"
    TanStackServer->>TanStackServer: Save Node record in PostgreSQL
```

The file never passes through your server -- the browser uploads directly to S3, keeping your server fast and lightweight.

---

## Part 1: AWS Account and S3 Bucket (Manual Steps)

These are done in your browser, not in code:

1. **Create an AWS account** at [aws.amazon.com](https://aws.amazon.com/) (requires email, credit card -- free tier covers 5GB S3 storage)
2. **Create an S3 bucket**:
   - Go to S3 in the AWS console
   - Create a bucket (e.g., `ixi-image-service`)
   - Region: pick one close to you (e.g., `ap-south-1` for India)
   - Keep "Block all public access" ON (presigned URLs bypass this)
3. **Set up CORS on the bucket** so browser uploads work:
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["PUT"],
       "AllowedOrigins": ["http://localhost:3000"],
       "ExposeHeaders": ["ETag"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```
4. **Create an IAM user** for your app:
   - Go to IAM > Users > Create User
   - Attach a policy with S3 `PutObject` permission on your bucket
   - Create an Access Key (save the **Access Key ID** and **Secret Access Key**)

## Part 2: Install AWS CLI

```bash
brew install awscli
aws configure
```

Enter your Access Key ID, Secret Access Key, region, and output format (`json`). This stores credentials in `~/.aws/credentials`.

## Part 3: Install AWS SDK

```bash
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

- `@aws-sdk/client-s3` -- talk to S3
- `@aws-sdk/s3-request-presigner` -- generate presigned URLs

## Part 4: Add AWS Config to `.env`

Add these to `.env`:

```
AWS_REGION="ap-south-1"
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
S3_BUCKET_NAME="ixi-image-service"
```

## Part 5: Create S3 Client Singleton

Create a new file `src/lib/s3.ts` (similar pattern to `src/lib/db.ts`):

- Initialize `S3Client` with region and credentials from env
- Export a helper function `getUploadPresignedUrl(key, contentType)` that generates a presigned PUT URL using `PutObjectCommand` + `getSignedUrl`

## Part 6: Create Server Function

Create `src/server/nodes.ts` with a `createServerFn` that:

1. Accepts file metadata (name, mimeType, sizeBytes)
2. Generates a storage key (e.g., `uploads/<uuid>/<filename>`)
3. Calls `getUploadPresignedUrl()` to get a presigned URL
4. Creates a `Node` record in the database with `storageKey` and metadata
5. Returns the presigned URL and node ID to the client

## Part 7: Wire Into Route

Update or create a route that:

1. Calls the server function to get a presigned URL
2. Uses `fetch(presignedUrl, { method: "PUT", body: file })` to upload directly to S3
3. Shows upload progress/status to the user
