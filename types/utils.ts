type Key = string | number;
type ArrayObject = Array<string | number | KeyObject>;
interface KeyObject {
  [key: string]: KeyObject | ArrayObject | null | undefined;
}
export type FilterKeyType = KeyObject | ArrayObject;

export interface DeepEqualConfig {
  /** only use keys of object during compare */
  includeObjectKeys?: FilterKeyType | null;
  /** ignore keys of object during compare */
  excludeObjectKeys?: FilterKeyType | null;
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
