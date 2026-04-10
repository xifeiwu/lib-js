/**
 * Port Range:
 * [3000, 3100): for net feature explore
 * [3100, 3200): for stable self service
 * [3200, 3300): for stable third-party service
 * [3400, 3500): for net feature explore, when [3000, 3100) are occupied by other service
 *
 */
export const PORT: {
  [key: string]: {
    port: number;
    description: string;
  };
} = {
  /** Start: for net feature explore */
  exploreStart: {
    port: 3050,
    description: 'start port for tmp usage',
  },
  exploreMemcached: {
    port: 3099,
    description: 'tmp port for memcached',
  },
  start3400: {
    port: 3050,
    description: 'start port for tmp usage',
  },
  /** End: for net feature explore */
  /** Start: for stable self service */
  // explorerHttpProtocol: {
  //   port: 3130,
  //   description: 'Http protocol Explorer',
  // },
  fullFeatureTcpServer: {
    port: 3160,
    description: 'A http server based on Koa and include all middlewares on module net',
  },
  fullFeatureHttpServer: {
    port: 3180,
    description: 'A http server based on Koa and include all middlewares on module net',
  },
  basicHttpServer: {
    port: 3181,
    description: 'For a http server with basic logic, such as test api',
  },
  httpMitmServer: {
    port: 3191,
    description: 'A mitm server that can intercept and modify request and response',
  },
  /** End: for stable service used by myself */

  /** Start: for stable third-party service */
  assistConviva: {
    port: 3200,
    description: 'assist for development of assist server',
  },
  convivaDockerEnv: {
    port: 3220,
    description: 'assist for development of assist server',
  },
  /** End: for stable third-party service */

  /**
   * Start: for webpack dev server port
   * start from 8020 to avoid conflict with frequently used ports, like 8000, 8080,
   */
  frontEndTemPortStart: {
    port: 8030,
    description: "when find free port for front-end project's temporary usage, start from this port",
  },
  reactTsxLessClient: {
    port: 8100,
    description: 'react-tsx-less client',
  },
  reactSmallApps: {
    port: 8101,
    description: 'small apps for react development',
  },
  reactVendorExplore: {
    port: 8102,
    description: 'Explore the implementation of frequently used react component vendors on code level.',
  },
  /** End: for webpack dev server port */
};
