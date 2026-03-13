# RiskSense AI - Đánh giá rủi ro khách hàng tiềm năng 🚀

Báo cáo bài tập cuối kỳ thực hành: **Xây dựng Ứng dụng Web AI cho Lĩnh vực Kinh tế/Kinh doanh**  
**Môn học:** Nền tảng Công nghệ Web / Ứng dụng Web trong Kinh tế số

## 🌟 Giới thiệu Dự án
**RiskSense AI** là một ứng dụng Web tương tác hiện đại, tận dụng sức mạnh của **Google Gemini API** để đánh giá tự động dựa trên thông tin hồ sơ tín dụng/kinh doanh của một khách hàng doanh nghiệp tiềm năng. Giao diện được thiết kế với xu hướng **Glassmorphism**, hiệu ứng blur, gradient cao cấp mang đến trải nghiệm UI/UX "Wow Factor" tinh tế.

### 👉 Link truy cập ứng dụng (Vercel): [Demo RiskSense AI (Vercel)](https://[YOUR_VERCEL_APP_URL_HERE]) *(Thay link sau khi deploy)*

---

## 🛠 Công nghệ sử dụng
- **Frontend Core**: HTML5 (Semantic), Vanilla CSS (CSS Variables, Flex/Grid, Keyframe Animations), Vanilla JavaScript (ES Modules, Async/Fetch API).
- **Trí tuệ Nhân tạo (AI)**: `Google Gemini 1.5 Flash API` được tích hợp qua REST API trực tiếp.
- **Tính năng nổi bật**:
  - Vẽ biểu đồ tròn (Vòng điểm số) bằng `<svg>` tự động render điểm (Score) linh động.
  - Phân tích và Parse định dạng `Markdown` trả về từ AI một cách liền mạch với thư viện `marked.min.js`.
  - Khả năng lưu trữ **API Key** mã hóa tạm thời qua `localStorage` phía Client. Thể hiện tính tương tác cao.

---

## ⚠️ Lưu ý về Bảo mật (API Key)
> 🚨 **VẤN ĐỀ BẢO MẬT (Theo Yêu Cầu Bài Tập)**: Trong ứng dụng này, API Key đang được người dùng nhập và gọi giao tiếp ở phía `Client-side JavaScript`. Đây là cách làm **Không An Toàn** cho các hệ thống Thực Tế Chuyên Nghiệp (Production). Tuy nhiên, cách tiếp cận này được thực hiện có chủ ý để giảm độ phức tạp và đáp ứng yêu cầu chấm bài, hỗ trợ GV kiểm tra tính năng một cách nhanh chóng. Trong môi trường thực tế, các cuộc gọi API cần phải được proxy qua backend (BFF) hoặc Edge Functions trên Vercel.

---

## 🚀 Hướng dẫn Cài đặt & Chạy (Local & Docker)

### 1. Chạy trực tiếp qua Trình duyệt (Không cần Node.js)
Vì dự án dùng Vanilla Stack, bạn chỉ cần một Web Server nhỏ:
- Cách nhanh nhất: Mở file `index.html` trong trình duyệt Chrome/Edge bằng cách **Live Server** (VS Code) hoặc kéo thả trực tiếp.

### 2. Triển khai bằng Docker (Docker Desktop)
Ứng dụng có thể được chạy tự động với Nginx bằng Docker.

1. Khởi động **Docker Desktop**.
2. Mở Terminal / PowerShell ở thư mục dự án và gõ lệnh build Image:
   ```bash
   docker build -t risk-app-frontend .
   ```
3. Chạy Docker Container:
   ```bash
   docker run -d -p 8080:80 --name risksense-web risk-app-frontend
   ```
4. Truy cập trình duyệt ở địa chỉ: [http://localhost:8080](http://localhost:8080)

### 3. Hướng dẫn Triển khai lên Vercel
1. Đảm bảo bạn đã `git push` source code này lên một repository GitHub (Public hoặc Private).
2. Đăng nhập vào [Vercel](https://vercel.com/) và kết nối với GitHub.
3. Import Repository, mọi cài đặt Framework Preset cứ để tự động (Vercel sẽ nhận diện đây là Static HTML).
4. Nhấn **Deploy** và kết thúc! Link triển khai điền lên phía đầu báo cáo này. 

---
**Tác giả:** [Tên Sinh Viên]  
**Mã SV:** [MSV của bạn]
