# Biến môi trường

Giá trị được kiểm tra khi build: các biến `NEXT_PUBLIC_*` tại [`src/shared/config/env.ts`](../../src/shared/config/env.ts), `ADMIN_LOGIN_PATH` tại [`src/shared/config/admin-login-path.ts`](../../src/shared/config/admin-login-path.ts); giá trị sai làm build lỗi. Mẫu khai báo nằm ở [`.env.example`](../../.env.example). Trang này không đọc file `.env` nào.

## Danh sách biến

| Biến | Cần cho | Nơi dùng | Khi thiếu |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Trang đăng nhập và nút đăng nhập Google | `google-oauth-provider.tsx` | Xem bên dưới |
| `NEXT_PUBLIC_SITE_URL` | Địa chỉ gốc của site trong canonical, sitemap, robots, Open Graph | `shared/constants/seo.ts` | Dùng `http://localhost:3000` |
| `NEXT_PUBLIC_API_URL` | Địa chỉ backend (API, socket, link CV, proxy ảnh PDF) | `shared/config/env.ts`, `middleware.ts` | Dev dùng `http://localhost:8081`; build production lỗi |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Nút liên hệ ở trang `/nha-tuyen-dung` và footer | `shared/config/env.ts` | Ẩn các nút và liên kết email; giá trị không phải email làm build lỗi |
| `NEXT_PUBLIC_MEDIA_URL` | Địa chỉ công khai của bucket ảnh trên Cloudflare R2 | `shared/config/env.ts`, `lib/utils/media-url.ts`, `middleware.ts`, `next.config.ts` | Dùng `NEXT_PUBLIC_API_URL` (ảnh lấy từ `/images` của backend) |
| `NEXT_PUBLIC_UPLOAD_ORIGIN` | Nơi trình duyệt tải ảnh lên bằng presigned URL | `shared/config/env.ts`, `features/file/lib/put-to-storage.ts`, `middleware.ts` | Build production lỗi; môi trường dev thì CSP chặn việc tải ảnh lên R2 |
| `ADMIN_LOGIN_PATH` | Đường dẫn bí mật của trang đăng nhập quản trị (chỉ phía server) | `shared/config/admin-login-path.ts`, `middleware.ts`, `next.config.ts` | Dev: `/admin/login` vẫn dùng được; build production lỗi |
| `NODE_ENV` | Do Next.js tự đặt | `app/error.tsx` | Khi là `development`, trang lỗi hiện thêm chi tiết lỗi |

Các biến có tiền tố `NEXT_PUBLIC_` được Next.js nhúng vào mã khi **build**, nên đổi giá trị cần chạy lại `npm run build` (hoặc khởi động lại `npm run dev`).

## Cách khai báo

Tạo file `.env.local` ở thư mục gốc (Next.js tự nạp). Mọi file `.env*` đã nằm trong `.gitignore` nên sẽ không bị commit; không đặt giá trị thật vào tài liệu hay vào lịch sử Git.

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<Google OAuth Client ID của bạn>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Chi tiết từng biến

### `ADMIN_LOGIN_PATH`

Đường dẫn duy nhất mở được trang đăng nhập của `SUPER ADMIN` và `HR`. Biến này chỉ đọc ở phía server (middleware và `next.config.ts`), không có tiền tố `NEXT_PUBLIC_`, nên không nằm trong mã gửi xuống trình duyệt.

- Định dạng: một đoạn đường dẫn, 16–64 ký tự thường, số hoặc gạch ngang, có ít nhất một chữ số. Tạo bằng:

  ```bash
  echo "/$(openssl rand -hex 12)"
  ```

- Khi đặt biến: middleware chuyển đường dẫn này vào trang `/admin/login` bên trong; gõ thẳng `/admin/login` nhận trang 404. Khách vào `/admin/...` hoặc `/hr/...` thấy trang 404, trừ khi trình duyệt đó đã từng đăng nhập quản trị (trình duyệt lưu lại đường dẫn đã dùng).
- Khi thiếu: môi trường dev giữ `/admin/login` như cũ; `npm run build` (và mọi bản build trên Vercel, kể cả Preview) báo lỗi.
- Trên Vercel: Settings → Environment Variables, loại **Sensitive**, giá trị khác nhau cho Production và Preview. Đổi giá trị cần redeploy.
- Không ghi giá trị thật vào repo, issue, PR hay tài liệu. Quản trị viên gửi đường dẫn cho HR qua kênh riêng. Khi một HR nghỉ hoặc đường dẫn bị lộ: đổi giá trị, redeploy, gửi đường dẫn mới và khóa tài khoản HR đó (đổi đường dẫn không thu hồi tài khoản).

### `NEXT_PUBLIC_GOOGLE_CLIENT_ID`

Khi thiếu, đã chạy thật trong môi trường dev không có biến này:

- Mỗi lần tải trang, console máy chủ ghi `NEXT_PUBLIC_GOOGLE_CLIENT_ID is not defined`, và ứng dụng chạy tiếp mà không có Google provider.
- Trang `/login` lỗi khi render trên máy chủ với `Google OAuth components must be used within GoogleOAuthProvider`. Phản hồi HTTP vẫn là 200 nhưng HTML chứa thông báo lỗi. Chưa mở trang trong trình duyệt để xem giao diện cuối cùng người dùng thấy.
- Các trang không có nút Google (trang chủ, việc làm, công ty, `/admin`, `/profile`) vẫn trả về bình thường.

Khi đặt biến này (thử với một giá trị giả có dạng `xxx.apps.googleusercontent.com`), lỗi trên biến mất. Muốn đăng nhập Google thật, cần Client ID tạo trong Google Cloud Console có cho phép địa chỉ web của bạn.

### `NEXT_PUBLIC_SITE_URL`

Đã chạy thật: đặt giá trị này thì dòng `Sitemap` trong `/robots.txt` và các thẻ `<loc>` trong `/sitemap.xml` đổi theo. Khi triển khai nhất thiết phải đặt, nếu không các địa chỉ này trỏ về `localhost:3000`.

### `NEXT_PUBLIC_API_URL`

Chỉ là origin của backend, ví dụ `https://api.example.com`. API nằm ở `<origin>/api/v1`; ảnh đại diện cũ vẫn có thể trỏ tới `<origin>/images`.

### `NEXT_PUBLIC_MEDIA_URL` và `NEXT_PUBLIC_UPLOAD_ORIGIN`

Cả hai chỉ là origin (không có đường dẫn) và không phải bí mật. Khóa truy cập R2 chỉ nằm ở backend.

- `NEXT_PUBLIC_MEDIA_URL`: domain công khai của bucket media, ví dụ `https://media.example.com`. Bucket cần CORS `GET` cho origin của frontend để xuất CV PDF lấy được ảnh đại diện.
- `NEXT_PUBLIC_UPLOAD_ORIGIN`: `https://<bucket uploads>.<account id>.r2.cloudflarestorage.com`. Presigned URL đặt tên bucket ở subdomain, nên thiếu phần này thì việc tải ảnh bị chặn.

## Source code liên quan

- [`src/components/google-oauth-provider.tsx`](../../src/components/google-oauth-provider.tsx): đọc `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- [`src/shared/constants/seo.ts`](../../src/shared/constants/seo.ts): đọc `NEXT_PUBLIC_SITE_URL`
- [`src/app/api/proxy-image/route.ts`](../../src/app/api/proxy-image/route.ts): danh sách máy chủ ảnh được phép
- [`src/features/cv-builder/lib/pdf/image-helpers.ts`](../../src/features/cv-builder/lib/pdf/image-helpers.ts): đổi địa chỉ ảnh sang proxy
- [`src/app/error.tsx`](../../src/app/error.tsx): dùng `NODE_ENV`
- [`src/shared/constants/constant.ts`](../../src/shared/constants/constant.ts): địa chỉ API dựng từ `NEXT_PUBLIC_API_URL`
- [`next.config.ts`](../../next.config.ts): máy chủ ảnh cho `next/image`, lấy từ biến môi trường
- [`src/lib/utils/media-url.ts`](../../src/lib/utils/media-url.ts): dựng URL ảnh
