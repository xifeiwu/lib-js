/**
 * Used to work together with tool react-tsx-less
 * This file contains utility functions used on frontend build by react-tsx-less
 */
import {AppInfo, ProjectInfo} from '../external';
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
 * A properly formatted basename should have a leading slash, but no trailing slash.
 * Get pathname prefix for each app entry
 * 1. app only config: /
 * 2. app under group: ${entryName}/
 * 3. embedded on qiankun: ${groupName}/${entryName}/
 * @returns pathname prefix
 */
export function getPrefixOfApp(appEntry: string, options?: {inQiankun?: boolean; prefix?: string}) {
  const app = getAppInfo(appEntry);
  if (!app) {
    throw new Error(`appEntry not exist in groupInfo: ${appEntry}`);
  }
  const {inQiankun, prefix = ''} = options ?? {};
  const basename = joinPath('/', getPrefixOfProject({inQiankun}), prefix, appEntry);
  if (basename.endsWith('/')) {
    return basename.substring(0, basename.length - 1);
  }
  return basename;
}

function getPublicPath() {
  if (window.__POWERED_BY_QIANKUN__) {
    return window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;
  }
  return '';
}
export function getPrefixOfProject(options?: {inQiankun?: boolean; prefix?: string}) {
  const projectInfo = getProjectInfo();
  const {name: projectName} = projectInfo;
  const {inQiankun, prefix = ''} = options ?? {};
  if (inQiankun || window.__POWERED_BY_QIANKUN__) {
    return `/${projectName}/`;
  }
  return '';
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
