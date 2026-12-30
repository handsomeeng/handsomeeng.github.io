#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
算法 3.3：差分攻击 (T, T, pi_S^{-1})

课本的 16-bit 4 轮 SPN 示例：
  S 盒 pi_S = [E, 4, D, 1, 2, F, B, 8, 3, A, 6, C, 5, 9, 0, 7]
  固定输入差分 x' = 0000 1011 0000 0000 = 0x0B00
  对应的 3 轮差分特征：
    0B00 --S--> 0200 --P--> 0040
         --S--> 0060 --P--> 0220
         --S--> 0550 --P--> 0606   (概率 8/16 * (6/16)^3 = 27/1024)
  进入第 4 轮时只有第 2、4 个 S 盒活跃（输入差分为 0110），
  第 1、3 个 S 盒输入差分为 0，因此过滤条件为 y_<1>=y_<1>*、y_<3>=y_<3>*。
  攻击猜测第 2、4 个 S 盒对应的最后轮子密钥 L1、L2（各 4 bit）。

数据文件每行是 "明文(16位二进制),密文(16位二进制)"。
文件中有重复行，程序按明文去重后再构造四元组。
"""

import argparse

# pi_S 及其逆 S 盒 pi_S^{-1}
PI_S = [0xE, 0x4, 0xD, 0x1, 0x2, 0xF, 0xB, 0x8,
        0x3, 0xA, 0x6, 0xC, 0x5, 0x9, 0x0, 0x7]
PI_S_INV = [0] * 16
for _i, _v in enumerate(PI_S):
    PI_S_INV[_v] = _i

DELTA = 0b0000101100000000  # 0x0B00


def nibble(v, i):
    """取第 i 个半字节（i = 1..4，1 为最高位半字节）"""
    return (v >> (4 * (4 - i))) & 0xF


def load_pairs(path):
    """读入 (x, y) 并去重，返回字典 {x: y}"""
    table = {}
    with open(path, "r") as f:
        for lineno, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            try:
                xb, yb = line.split(",")
                x, y = int(xb, 2), int(yb, 2)
            except ValueError as exc:
                raise ValueError(f"第 {lineno} 行格式错误: {line!r}") from exc
            if x in table and table[x] != y:
                raise ValueError(f"明文 {x:04X} 对应了不同的密文")
            table[x] = y
    return table


def main():
    parser = argparse.ArgumentParser(description="算法 3.3 差分攻击")
    parser.add_argument("path", nargs="?", default="plaint_ciphertext.txt",
                        help="明文-密文对文件")
    parser.add_argument("--delta", default=None,
                        help="固定输入差分（默认 0x0B00）")
    parser.add_argument("--top", type=int, default=10,
                        help="显示前多少个候选")
    args = parser.parse_args()

    delta = int(args.delta, 0) if args.delta else DELTA
    table = load_pairs(args.path)

    # 由 (x, x*) 构造四元组 (x, x*, y, y*)
    T = []
    for x, y in table.items():
        xstar = x ^ delta
        if xstar in table and x < xstar:
            T.append((x, xstar, y, table[xstar]))

    # 过滤：y_<1> = y_<1>* 且 y_<3> = y_<3>*
    filtered = [
        q for q in T
        if nibble(q[2], 1) == nibble(q[3], 1)
        and nibble(q[2], 3) == nibble(q[3], 3)
    ]

    # 算法 3.3 的计数循环
    count = [[0] * 16 for _ in range(16)]
    for x, xstar, y, ystar in filtered:
        y2, y4 = nibble(y, 2), nibble(y, 4)
        ys2, ys4 = nibble(ystar, 2), nibble(ystar, 4)

        for L1 in range(16):
            # v^4_<2> = L1 xor y_<2>, u^4_<2> = pi_S^{-1}(v^4_<2>)
            u2 = PI_S_INV[L1 ^ y2]
            u2s = PI_S_INV[L1 ^ ys2]
            if (u2 ^ u2s) != 0b0110:
                continue

            for L2 in range(16):
                # v^4_<4> = L2 xor y_<4>, u^4_<4> = pi_S^{-1}(v^4_<4>)
                u4 = PI_S_INV[L2 ^ y4]
                u4s = PI_S_INV[L2 ^ ys4]
                if (u4 ^ u4s) == 0b0110:
                    count[L1][L2] += 1

    # 找最大计数
    candidates = [
        (count[L1][L2], L1, L2)
        for L1 in range(16) for L2 in range(16)
    ]
    candidates.sort(reverse=True)

    print(f"去重后 (x, y) 对数    : {len(table)}")
    print(f"输入差分 x'           : {delta:016b} (0x{delta:04X})")
    print(f"满足 x' 的四元组数 T  : {len(T)}")
    print(f"过滤后剩余的四元组数 : {len(filtered)}")
    print(f"计数器总和             : {sum(map(sum, count))}")
    print(f"\nTop {args.top} 候选 (count, L1, L2):")
    for c, L1, L2 in candidates[:args.top]:
        print(f"  count={c:3d}   L1={L1:04b} ({L1:X})   L2={L2:04b} ({L2:X})")

    c, L1, L2 = candidates[0]
    print(f"\nmaxkey = (L1, L2) = ({L1:04b}, {L2:04b}) = ({L1:X}, {L2:X})")
    print(f"最后轮子密钥 K^5 的第 2、4 个半字节为 {L1:X}、{L2:X}，即 K^5 = ?{L1:X}?{L2:X}")


if __name__ == "__main__":
    main()
