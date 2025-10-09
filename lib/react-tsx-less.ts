/**
 * Used to work together with tool react-tsx-less
 * This file contains utility functions used on frontend build by react-tsx-less
 */
import {AppInfo, ProjectInfo, StaticFileInfoFe, StaticInfo} from '../external';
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

interface GetProjectPathPrefixOptions {
  useProjectName?: boolean;
  prefix?: string;
}
/**
 * @deprecated by getPathPrefixOfProject
 */
export function getUrlPrefixOfProject(options?: GetProjectPathPrefixOptions) {
  const projectInfo = getProjectInfo();
  const {name: projectName} = projectInfo;
  const {useProjectName, prefix = ''} = options ?? {};
  const parts = ['/', prefix];
  if (useProjectName || window.__POWERED_BY_QIANKUN__) {
    parts.push(projectName);
  }
  return joinPath(...parts);
}
export function getPathPrefixOfProject(options?: GetProjectPathPrefixOptions) {
  return getUrlPrefixOfProject(options);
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
export function getUrlPrefixOfApp(entryName: string, options?: GetProjectPathPrefixOptions) {
  const app = getAppInfo(entryName);
  if (!app) {
    throw new Error(`appEntry not exist in groupInfo: ${entryName}`);
  }
  const basename = joinPath(getPathPrefixOfProject(options), entryName);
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
export function getPathPrefixOfApp(appEntry: string, options?: GetProjectPathPrefixOptions) {
  return getUrlPrefixOfApp(appEntry, options);
}

export function getAppInfoByUrl(options?: GetProjectPathPrefixOptions) {
  const appInfos = getApps();
  const projectPrefix = getPathPrefixOfProject(options);
  const {pathname} = location;
  /** match long pathname first */
  const sortedAppInfos = [...appInfos];
  const appInfo = sortedAppInfos
    .sort((pre, next) => next.entryName.length - pre.entryName.length)
    .find(it => {
      return pathname.startsWith(joinPath(projectPrefix, it.entryName));
    });
  if (!appInfo) {
    return {};
  }
  const pathPrefix = getPathPrefixOfApp(appInfo.entryName, options);
  return {appInfo, pathPrefix};
}

interface FileInfo {
  fileName: string;
  pathname: string;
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
          pathname: joinPath(to, filepath),
        };
      });
  });
}

export function getStaticInfoListOfProject(projectInfo: ProjectInfo): Array<StaticInfo & {app?: AppInfo}> {
  const {staticInfoList = [], apps = []} = projectInfo;
  const result: Array<StaticInfo & {app?: AppInfo}> = [...staticInfoList];
  for (const app of apps) {
    for (const info of app.staticInfoList ?? []) {
      result.push({
        ...info,
        app,
      });
    }
  }
  return result;
}
// export function getStaticInfoMap(projectInfo: ProjectInfo): Record<string, StaticInfo> {
//   const {staticInfoList = [], apps = []} = projectInfo;
//   const result: Record<string, StaticInfo> = {};
//   const pushToResult = (staticInfoList: StaticInfo[], keyPrefix: string) => {
//     for (const it of staticInfoList) {
//       const {to} = it;
//       const key = keyPrefix ? `[${keyPrefix}]` : '' + to.replaceAll('/', '-');
//       result[key] = it;
//     }
//   };
//   pushToResult(staticInfoList, '');
//   apps.forEach(it => {
//     pushToResult(it.staticInfoList ?? [], it.entryName);
//   });
//   return result;
// }

/**
 * A map from target file to source file(s).
 * Mainly used to check whether there are multiple source build to the same distro file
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

/**
 * convert StaticInfo to item list for front-end render
 */
export function toFeStaticInfoList(
  staticInfo: StaticInfo,
  options?: {htmlFirst?: boolean; pathPrefix?: string}
): StaticFileInfoFe[] {
  const {htmlFirst, pathPrefix = '/'} = options ?? {};
  const {from, to, files: originFiles} = staticInfo;
  const files = [...originFiles];
  if (htmlFirst) {
    files.sort((pre, next) => {
      const i1 = pre.endsWith('.html') ? 0 : 1;
      const i2 = next.endsWith('.html') ? 0 : 1;
      return i1 - i2;
    });
  }
  const result = files.map(it => {
    const toFile = joinPath(to, it);
    const fromFile = joinPath(from, it);
    // const {toFile, fromFile} = it;
    return {
      text: toFile,
      href: joinPath(pathPrefix, toFile),
      attrs: {
        source: fromFile,
      },
      file: it,
    };
  });
  return result;
}
