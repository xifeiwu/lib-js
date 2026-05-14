import type {AppInfo, ProjectInfo} from '../../../types/common/vite-tool';

export interface GetProjectPathPrefixOptions {
  useProjectName?: boolean;
  prefix?: string;
}

export interface AppInfoByUrl {
  appInfo?: AppInfo;
  pathPrefix?: string;
  /** The concrete app entry matched from AppInfo.entryNames. */
  entryName?: string;
}

function joinPath(...parts: Array<string | undefined>) {
  const path = parts
    .filter((part): part is string => part !== undefined && part !== '')
    .join('/')
    .replace(/\/+/g, '/');

  if (!path) {
    return '/';
  }
  const result = path.startsWith('/') ? path : `/${path}`;
  return result.length > 1 && result.endsWith('/') ? result.slice(0, -1) : result;
}

function getProjectName(projectInfo: ProjectInfo) {
  return (projectInfo as ProjectInfo & {name?: string}).name;
}

type WindowWithViteToolInfo = {
  __POWERED_BY_QIANKUN__?: boolean;
  projectInfo?: ProjectInfo;
};

function getViteToolWindow() {
  return window as unknown as WindowWithViteToolInfo;
}

export function getProjectInfo() {
  return getViteToolWindow().projectInfo;
}

export function getApps() {
  return getProjectInfo()?.apps ?? [];
}

export function getPathPrefixOfProject(options?: GetProjectPathPrefixOptions) {
  const projectInfo = getProjectInfo();
  const projectName = projectInfo ? getProjectName(projectInfo) : undefined;
  const {useProjectName, prefix = ''} = options ?? {};
  const parts = ['/', prefix];

  if ((useProjectName || getViteToolWindow().__POWERED_BY_QIANKUN__) && projectName) {
    parts.push(projectName);
  }

  return joinPath(...parts);
}

export function getPathPrefixOfApp(entryName: string, options?: GetProjectPathPrefixOptions) {
  return joinPath(getPathPrefixOfProject(options), entryName);
}

export function getAppInfoByUrl(options?: GetProjectPathPrefixOptions): AppInfoByUrl {
  const projectPrefix = getPathPrefixOfProject(options);
  const {pathname} = location;
  const appEntries = getApps()
    .flatMap(appInfo => {
      return appInfo.entryNames.map(entryName => ({appInfo, entryName}));
    })
    .sort((pre, next) => next.entryName.length - pre.entryName.length);

  const matched = appEntries.find(({entryName}) => {
    return pathname.startsWith(joinPath(projectPrefix, entryName));
  });

  if (!matched) {
    return {};
  }

  const {appInfo, entryName} = matched;
  return {
    appInfo,
    entryName,
    pathPrefix: getPathPrefixOfApp(entryName, options),
  };
}
