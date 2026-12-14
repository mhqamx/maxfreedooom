#!/usr/bin/env python3
"""Prepare one signed Debug APK and its download metadata. Does not build or publish."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import zipfile


def prepare(apk, build_tools):
    apk = apk.resolve(strict=True)
    subprocess.run([str(build_tools / 'apksigner'), 'verify', str(apk)], check=True)
    info = subprocess.check_output([str(build_tools / 'aapt'), 'dump', 'badging', str(apk)], text=True)
    package = re.search(r"package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'", info)
    sdk = re.search(r"sdkVersion:'(\d+)'", info)
    if not package or not sdk or package[1] != 'com.demo.videopick' or 'application-debuggable' not in info:
        raise SystemExit('请选择 com.demo.videopick 的已签名 Debug APK。')
    endpoint = b'https://maxfreedooom.cn/videopick-api/resolve'
    with zipfile.ZipFile(apk) as archive:
        if not any(endpoint in archive.read(n) for n in archive.namelist() if re.fullmatch(r'classes\d*\.dex', n)):
            raise SystemExit('APK 中未找到当前 ECS 接口，请先重新构建。')
    digest = hashlib.sha256(apk.read_bytes()).hexdigest()
    version = re.sub(r'[^a-zA-Z0-9._-]', '-', package[3])
    filename = f'videopick-{version}-debug-{digest[:12]}.apk'
    target = Path(__file__).resolve().parent / 'downloads'
    target.mkdir(exist_ok=True)
    temporary = target / (filename + '.tmp')
    shutil.copyfile(apk, temporary)
    if hashlib.sha256(temporary.read_bytes()).hexdigest() != digest:
        raise SystemExit('复制校验失败。')
    temporary.replace(target / filename)
    metadata = {
        'versionName': package[3], 'versionCode': int(package[2]),
        'packageName': package[1], 'minSdk': int(sdk[1]), 'channel': 'debug',
        'filename': filename, 'url': './' + filename, 'sizeBytes': apk.stat().st_size,
        'sha256': digest, 'preparedAt': datetime.now(timezone.utc).isoformat(),
    }
    metadata_tmp = target / 'android.json.tmp'
    metadata_tmp.write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + '\n')
    metadata_tmp.replace(target / 'android.json')
    print(json.dumps(metadata, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--apk', type=Path, required=True)
    parser.add_argument('--build-tools', type=Path, required=True)
    args = parser.parse_args()
    prepare(args.apk, args.build_tools)
