type Key = string | number;
export interface CompareFilter {
  [key: string]: CompareFilter | undefined | null;
}
// export type FilterKeyType = KeyObject | ArrayObject;
export interface DeepEqualConfig {
  /** only use keys of object during compare */
  includeObjectKeys?: CompareFilter | null;
  /** ignore keys of object during compare */
  excludeObjectKeys?: CompareFilter | null;
  /** ignored keys during compare */
  // ignoreKeysList?: Key[][];
  /** collect key from top to bottom */
  keyStack?: Array<Key>;
  /** current compared depth of object */
  depth?: number;
  /** will print compare status(such as keyStack) if in debug mode */
  debug?: boolean;
  /** used when you do not want to print all keyStack */
  maxPrintDepth?: number;
}

export type FilterItem =
  | string
  | number
  | object
  | RegExp
  | Array<string | number | object>
  | ((value: any) => boolean);
