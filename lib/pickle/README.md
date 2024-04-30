## intro

本项目的逻辑基于pickleparser，picklefriend

## reference

[pickleparser](https://github.com/ewfian/pickleparser/)，ts实现，loads的逻辑比较全面，包括了一些复杂的case，但是没有dumps的逻辑。
[picklefriend](https://github.com/joaopfg/picklefriend)，同时有loads与dumps的逻辑，但实现的比较简单。dumps的逻辑可以参考。使用字符串解析比如Buffer兼容性更好。
[python pickle](https://github.com/python/cpython/blob/f329a8bc1e57e454852f8887df6267b42047cd1b/Lib/pickle.py#L529)，python实现的pickle。

## Docs

[Python pickle 反序列化实例分析](https://cloud.tencent.com/developer/article/2283058)

## TODO

There are many points that can improve:

1. Both parse and dump use opcode.
2. Use Buffer during dump process.