# Navimaps public distribution

Trang công khai: `https://navimapsios.github.io/`

Website đọc `latest-release.json` cho iOS và `latest-android-release.json` cho Android. iOS chỉ chấp nhận tag `ios-vX.Y.Z` có asset tên chính xác `Navimaps.ipa`.

Android lấy metadata từ release `Android` của `nhutvo2310/Navimaps`. Workflow `sync-public-ios.yml` đồng bộ metadata lên website khi thay đổi mã trang hoặc theo lịch mỗi 30 phút. APK đã ký được tải trực tiếp từ release đó. Workflow build iOS giữ lại metadata Android khi xuất bản website.

Mã nguồn ứng dụng iOS không nằm trong repository public này. IPA được build từ workflow của repository nguồn và mirror sang đây bằng `PUBLIC_RELEASE_TOKEN`.
