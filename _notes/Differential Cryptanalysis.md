---
title: "Differential Cryptanalysis"
date: 2026-12-23
tags: [学习, 密码分析, 代码实验]
summary: "利用差分（异或）后的输入明文经过多轮加密之后对应特定输出差分的不均匀性建立区分期，进而恢复密钥"
code_url: "https://github.com/handsomeeng/handsomeeng.github.io/blob/main/examples/shamir_secret_sharing.py"
references:
  - title: "Adi Shamir, How to Share a Secret (1979), DOI 10.1145/359168.359176"
    url: "https://doi.org/10.1145/359168.359176"

---

## 引入

迭代型的分组密码，一般结构都是：

![image-20261223140518067](C:\Users\32814\AppData\Roaming\Typora\typora-user-images\image-20261223140518067.png)

其中：

$P$：明文

$C$：密文。$C = E_K(P)$

$F$：轮函数

$K_i$：轮密钥（其中$r$​为轮数）

在已知明文攻击（CPA）的条件下，如何恢复密钥？

## 基本原理

### 一、差分（Difference）

已知分组密码AES、DES都有轮密钥异或、替换（Substitution-box）和置换（Permutation-box），先不考虑替换和置换，如果$C=P \oplus  K$​
$$
C_1 = P_1 \oplus K, 
C_2 = P_2 \oplus K
$$
此时$ C_1 \oplus C_2 = P_1 \oplus P_2$​，消除了密钥的影响。

在这里我们把异或运算（XOR)定义为差分，同样的差分也可以是减运算。

- $c \oplus c'$或者$c - c'$

那对于一般的加密算法呢？

### 二、一轮加密

![image-20261223165431943](C:\Users\32814\AppData\Roaming\Typora\typora-user-images\image-20261223165431943.png)

$c=S(m\oplus k_0)\oplus k_1$

$c^{\prime}=S(m^{\prime}\oplus k_0)\oplus k_1$

$c\oplus c^{\prime}=S(m\oplus k_0)\oplus S(m^{\prime}\oplus k_0)$

$m\oplus m^{\prime}=S^{-1}(c\oplus k_1)\oplus S^{-1}(c^{\prime}\oplus k_1)$​

此时解方程，满足方程的就是正确密钥。

举例子

s盒 01 11 10 00

k0 = 00 k1 = 11

m c = 01 00

m2 c2 = 11 11

代入所有的候选key，求得k0和k1。

### 三、二轮加密

![image-20261223171130770](C:\Users\32814\AppData\Roaming\Typora\typora-user-images\image-20261223171130770.png)

此时密文异或只能消去$K_2$的影响，明文异或只能消去$K_0$​的影响。

假设s盒为：

![image-20261223172039552](C:\Users\32814\AppData\Roaming\Typora\typora-user-images\image-20261223172039552.png)

并且s盒的差分分布表为：

| **𝒖**   | 𝒖’      | **𝒗**   | 𝒗‘      | 𝒗⨁𝒗‘    |
| ------- | ------- | ------- | ------- | ------- |
| **0x0** | **0xf** | **0x6** | **0xb** | **0xd** |
| **0x1** | **0xe** | **0x4** | **0x9** | **0xd** |
| **0x2** | **0xd** | **0xc** | **0xa** | **0x6** |
| **0x3** | **0xc** | **0x5** | **0x8** | **0xd** |
| **0x4** | **0xb** | **0x**  | **0xd** | **0xd** |
| **0x5** | **0xa** | **0x7** | **0x3** | **0x4** |
| **0x6** | **0x9** | **0x2** | **0xf** | **0xd** |
| **0x7** | **0x8** | **0xe** | **0x1** | **0xf** |
| **0x8** | **0x7** | **0x1** | **0xe** | **0xf** |
| **0x9** | **0x6** | **0xf** | **0x2** | **0xd** |
| **0xa** | **0x5** | **0x3** | **0x7** | **0x4** |
| **0xb** | **0x4** | **0xd** | **0x0** | **0xd** |
| **0xc** | **0x3** | **0x8** | **0x5** | **0xd** |
| **0xd** | **0x2** | **0xa** | **0xc** | **0x6** |
| **0xe** | **0x1** | **0x9** | **0x4** | **0xd** |
| **0xf** | **0x0** | **0xb** | **0x6** | **0xd** |

可以看出如果$u\oplus u^{\prime}=\mathrm{f}$,那么经过s盒得到的

$\bullet\Pr(v\oplus v^{\prime}=\mathrm{d})=\frac{10}{16} $​

也就意味着需要明文的差分为$f$​。

因为异或的影响此时方程可以变成：

![image-20261223172912454](C:\Users\32814\AppData\Roaming\Typora\typora-user-images\image-20261223172912454.png)

解方程，满足方程的可能是正确密钥，不满足的也可能是正确密钥，但是需要删选已知的明文对了，他们需要满足差分值为$f$​。而不是任意两对明密文都可以用来解方程。

### 四、三轮加密

有了两轮的思路，三轮的思路变成了能不能找到一个更高概率的差分路径，使得经过两个s盒之后得到的差分结果要比随机得到的概率更高。例如假设第一个s盒$\frac{10}{16}$，第二个s盒找到另外一个高概率的变换$\frac{6}{16}$，这两轮撑起来的概率大于随机获得的$\frac{1}{16}$​​，那就意味着可以用这条我们找到的差分路径来恢复密钥。

推广到更多轮之后（DES 16轮 AES 10、12、14轮），差分区分器是否能以高的概率成功？所以对于多轮的差分攻击实现密钥恢复，重点就是找到高概率的差分路径。（因此对于SPN结构的分组密码来说，S盒的差分均匀度是很重要的指标，用来衡量非线性S盒抵抗差分分析的能力）。

![image-20261223200716641](C:\Users\32814\AppData\Roaming\Typora\typora-user-images\image-20261223200716641.png)

## 密钥恢复

首先要计算s盒的差分分布表。

$\delta_S(\alpha,\beta)=\left|\left\{x\in GF(2)^n:S(x)\oplus S(x\oplus \alpha)=\beta\right\}\right|$​

```c++
#include <array>

using DDT = array<array<int, 16>, 64>;   // 64 行 × 16 列

DDT makeDDT(int box) {
    DDT ddt{};                           // 生成时清零
    for (int dx = 0; dx < 64; ++dx) 
        for (int x = 0; x < 64; ++x) {
            int dy = applySBox(box, x) ^ applySBox(box, x ^ dx);
            ++ddt[dx][dy];
        }
    return ddt;
}
```

核心就是中间的两步循环。

接下来举一个实例：

例如我们找到了一个差分路径使得它在最后一轮s盒之前是不均匀的，并且能够与随机结果明显区分开，针对我们找到的特殊路径：

```text
0B00 --S--> 0200 --P--> 0040
     --S--> 0060 --P--> 0220
     --S--> 0550 --P--> 0606   (概率 8/16 * (6/16)^3 = 27/1024)
```

因此按照输入差分$x' = 0000 1011 0000 0000$,得到第四轮时输入差分1为`0000 0110 0000 0110`。

现在假设我们有8000个随机的明密文对，他们之间没有特定的差分特性，首先，需要找到满足 `x* = x ^ 0x0B00` 的配对（436对），然后我们观察第三轮s盒后`0606`，有特征 `y_<1> = y_<1>*` 且 `y_<3> = y_<3>*`（因为$0x0$​​​经过一个s盒之后还是0），可以再次筛选，得到33对，在按照我们的差分思路，猜测所有的候选8比特密钥并计数，最高的key就是我们要的结果。

**算法 3.3 差分攻击** $(\mathcal{T}, T, \pi_S^{-1})$

for $(L_1, L_2) \leftarrow (0,0)$ to $(F,F)$
    do Count$[L_1, L_2] \leftarrow 0$
for each $(x, y, x^*, y^*) \in \mathcal{T}$
    do
        if $(y_{\langle 1 \rangle} = (y_{\langle 1 \rangle})^*)$ and $(y_{\langle 3 \rangle} = (y_{\langle 3 \rangle})^*)$
            then
                for $(L_1, L_2) \leftarrow (0,0)$ to $(F,F)$
                    do
                        $v_{\langle 2 \rangle}^4 \leftarrow L_1 \oplus y_{\langle 2 \rangle}$
                        $v_{\langle 4 \rangle}^4 \leftarrow L_2 \oplus y_{\langle 4 \rangle}$
                        $u_{\langle 2 \rangle}^4 \leftarrow \pi_S^{-1}(v_{\langle 2 \rangle}^4)$
                        $u_{\langle 4 \rangle}^4 \leftarrow \pi_S^{-1}(v_{\langle 4 \rangle}^4)$
                        $(v_{\langle 2 \rangle}^4)^* \leftarrow L_1 \oplus (y_{\langle 2 \rangle})^*$
                        $(v_{\langle 4 \rangle}^4)^* \leftarrow L_2 \oplus (y_{\langle 4 \rangle})^*$
                        $(u_{\langle 2 \rangle}^4)^* \leftarrow \pi_S^{-1}((v_{\langle 2 \rangle}^4)^*)$
                        $(u_{\langle 4 \rangle}^4)^* \leftarrow \pi_S^{-1}((v_{\langle 4 \rangle}^4)^*)$
                        $(u_{\langle 2 \rangle}^4)' \leftarrow u_{\langle 2 \rangle}^4 \oplus (u_{\langle 2 \rangle}^4)^*$
                        $(u_{\langle 4 \rangle}^4)' \leftarrow u_{\langle 4 \rangle}^4 \oplus (u_{\langle 4 \rangle}^4)^*$
                        if $((u_{\langle 2 \rangle}^4)' = 0110)$ and $((u_{\langle 4 \rangle}^4)' = 0110)$
                            then Count$[L_1, L_2] \leftarrow$ Count$[L_1, L_2] + 1$
max $\leftarrow -1$
for $(L_1, L_2) \leftarrow (0,0)$ to $(F,F)$
    do
        if Count$[L_1, L_2] >$ max
            then
                max $\leftarrow$ Count$[L_1, L_2]$
                maxkey $\leftarrow (L_1, L_2)$
output(maxkey)

```python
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

```

