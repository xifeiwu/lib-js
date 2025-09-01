/**
 * Used to work together with tool react-tsx-less
 * This file contains utility functions used on frontend build by react-tsx-less
 */
import {AppInfo, ProjectInfo, StaticInfo} from '../external';
import {joinPath} from '../service';

declare global {
  interface Window {
    __POWERED_BY_QIANKUN__?: boolean;
    __INJECTED_PUBLIC_PATH_BY_QIANKUN__?: string;
    buildEnv: {
      timestamp: number;
    };
    projectInfo: ProjectInfo;
  }
}

export function getProjectInfo() {
  return window.projectInfo;
}
export function getApps() {
  return window.projectInfo?.apps;
}

/**
 * @param entryName for single app, entryName is no need to paas
 * @returns
 */
export function getAppInfo(entryName?: string) {
  const appInfos = getApps();
  return appInfos.find(it => it.entryName === entryName);
}

/**
 * @deprecated by getPathPrefixOfApp
 */
export function getUrlPrefixOfApp(
  appEntry: string,
  options?: {includeProjectName?: boolean; prefix?: string}
) {
  const app = getAppInfo(appEntry);
  if (!app) {
    throw new Error(`appEntry not exist in groupInfo: ${appEntry}`);
  }
  const {includeProjectName, prefix = ''} = options ?? {};
  const basename = joinPath(getPathPrefixOfProject({includeProjectName}), prefix, appEntry);
  if (basename.endsWith('/')) {
    return basename.substring(0, basename.length - 1);
  }
  return basename;
}

/**
 * A properly formatted basename should have a leading slash, but no trailing slash.
 * Get pathname prefix for each app entry
 * 1. app only config: /
 * 2. app under group: ${entryName}/
 * 3. embedded on qiankun: ${groupName}/${entryName}/
 * @returns pathname prefix
 */
export function getPathPrefixOfApp(
  appEntry: string,
  options?: {includeProjectName?: boolean; prefix?: string}
) {
  return getUrlPrefixOfApp(appEntry, options);
}

function getPublicPath() {
  if (window.__POWERED_BY_QIANKUN__) {
    return window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;
  }
  return '';
}

/**
 * @deprecated by getPathPrefixOfProject
 */
export function getUrlPrefixOfProject(options?: {includeProjectName?: boolean; prefix?: string}) {
  const projectInfo = getProjectInfo();
  const {name: projectName} = projectInfo;
  const {includeProjectName, prefix = ''} = options ?? {};
  const parts = ['/', prefix];
  if (includeProjectName || window.__POWERED_BY_QIANKUN__) {
    parts.push(projectName);
  }
  return joinPath(...parts);
}
export function getPathPrefixOfProject(options?: {includeProjectName?: boolean; prefix?: string}) {
  return getUrlPrefixOfProject(options);
}

interface FileInfo {
  fileName: string;
  pathname: string;
}
function getStaticFileHref(pathname: string) {
  let publicPath = getPublicPath();
  if (!publicPath) {
    return pathname;
  }
  if (pathname.startsWith('/')) {
    pathname = pathname.substring(1);
  }
  if (publicPath.endsWith('/')) {
    publicPath = publicPath.substring(0, publicPath.length - 1);
  }
  return `${publicPath}/${pathname}`;
}

export function getHtmlFileList(appInfo?: AppInfo): FileInfo[][] {
  let htmlFileList: FileInfo[][] = [];
  if (!appInfo) {
    return htmlFileList;
  }
  const {staticInfoList} = appInfo;
  if (!Array.isArray(staticInfoList)) {
    return htmlFileList;
  }
  return staticInfoList.map(it => {
    const {to, files = []} = it;
    return files
      .filter(filepath => filepath.endsWith('.html'))
      .map<FileInfo>(filepath => {
        return {
          fileName: filepath,
          pathname: getStaticFileHref(
            ['', ...[...to.split('/'), ...filepath.split('/')].filter(it => it)].join('/')
          ),
        };
      });
  });
}

export function getStaticInfoListOfProject(projectInfo: ProjectInfo): StaticInfo[] {
  const {staticInfoList, apps = []} = projectInfo;
  const infoList = [staticInfoList, ...apps.map(it => it.staticInfoList)]
    .filter(it => Array.isArray(it))
    .flat();
  return infoList;
}

/**
 * A map from target file to source file(s).
 */
export function getStaticFileMap(staticFiles: StaticInfo[], originValue?: Record<string, string | string[]>) {
  const fileMap: Record<string, string | string[]> = {...(originValue ?? {})};
  for (const info of staticFiles) {
    const {files, from, to} = info;
    for (const file of files) {
      const toFile = joinPath(to, file);
      const fromFile = joinPath(from, file);
      if (fileMap[toFile] === undefined) {
        fileMap[toFile] = fromFile;
      } else {
        if (!Array.isArray(fileMap[toFile])) {
          fileMap[toFile] = [fileMap[toFile]];
        }
        fileMap[toFile].push(fromFile);
      }
    }
  }
  return fileMap;
}

export function getListItems(fileMap: Record<string, string | string[]>, options?: {htmlFirst?: boolean}) {
  const fileList = Object.entries(fileMap).map<{
    toFile: string;
    fromFile: string;
  }>(it => {
    const [toFile, fromFile] = it;
    return {
      toFile,
      fromFile: Array.isArray(fromFile) ? fromFile[0] : fromFile,
    };
  });
  if (options?.htmlFirst) {
    fileList.sort((pre, next) => {
      const i1 = pre.toFile.endsWith('.html') ? 0 : 1;
      const i2 = next.toFile.endsWith('.html') ? 0 : 1;
      return i1 - i2;
    });
  }
  const infoList = fileList.map(it => {
    const {toFile, fromFile} = it;
    return {
      text: toFile,
      href: '/' + toFile,
      attrs: {
        source: fromFile,
      },
    };
  });
  return infoList;
}
