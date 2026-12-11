(() => {
    const releasePage = "https://github.com/nhutvo2310/Navimaps/releases/tag/Android";
    const assetBase = "https://github.com/nhutvo2310/Navimaps/releases/download/Android/";
    const download = document.getElementById("androidDownload");
    const version = document.getElementById("androidVersion");
    const build = document.getElementById("androidBuild");
    const time = document.getElementById("androidTime");
    const status = document.getElementById("androidStatus");
    const source = document.getElementById("androidSource");
    const dot = document.getElementById("androidStatusDot");

    function validate(manifest) {
        if (!manifest || manifest.package_name !== "vn.navimaps.android" || manifest.tag !== "Android" ||
            typeof manifest.version !== "string" || !/^\d+\.\d+\.\d+$/.test(manifest.version) ||
            !Number.isSafeInteger(manifest.build_number) || manifest.build_number < 1 ||
            typeof manifest.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(manifest.sha256) ||
            !Number.isSafeInteger(manifest.size) || manifest.size < 1 ||
            !Number.isFinite(Date.parse(manifest.built_at))) {
            throw new Error("Invalid Android release metadata");
        }
        const expectedUrl = `${assetBase}Navimaps-Android-${manifest.version}-${manifest.build_number}-${manifest.sha256.slice(0, 12)}.apk`;
        if (manifest.download_url !== expectedUrl) {
            throw new Error("Unexpected Android APK URL");
        }
        return manifest;
    }

    async function loadAndroidRelease() {
        try {
            const url = new URL("latest-android-release.json", document.baseURI);
            url.searchParams.set("_", Date.now().toString());
            const response = await fetch(url, { cache: "no-store" });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const manifest = validate(await response.json());
            version.textContent = `v${manifest.version}`;
            build.textContent = `Build ${manifest.build_number}`;
            time.textContent = `Thời gian build: ${formatBuildTime(manifest.built_at)}`;
            status.textContent = "APK chính thức sẵn sàng để cài đặt.";
            source.textContent = `Android 8.0 trở lên · ${(manifest.size / 1000000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} MB · APK đã ký`;
            download.href = manifest.download_url;
            download.textContent = "Tải APK Android";
            dot.classList.remove("error");
            dot.classList.add("ready");
        } catch {
            version.textContent = "Xem bản phát hành";
            build.textContent = "Build —";
            time.textContent = "Thời gian build —";
            status.textContent = "Không đọc được thông tin phiên bản. Bạn vẫn có thể tải APK từ GitHub.";
            source.textContent = "Android 8.0 trở lên · APK đã ký";
            download.href = releasePage;
            download.textContent = "Mở bản phát hành Android";
            dot.classList.remove("ready");
            dot.classList.add("error");
        }
    }

    document.getElementById("retryButton").addEventListener("click", loadAndroidRelease);
    loadAndroidRelease();
})();
