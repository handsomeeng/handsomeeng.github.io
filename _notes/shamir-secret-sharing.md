---
title: "Shamir 秘密分享：多项式视角"
date: 2026-12-22
tags: [学习, 密码学, MPC, 代码实验]
summary: "用有限域上的低次多项式，把阈值重构写成拉格朗日插值。"
code_url: "https://github.com/handsomeeng/handsomeeng.github.io/blob/main/examples/shamir_secret_sharing.py"
references:
  - title: "Adi Shamir, How to Share a Secret (1979), DOI 10.1145/359168.359176"
    url: "https://doi.org/10.1145/359168.359176"
---

## 问题

给定秘密 $$s$$，希望把它分成 $$n$$ 份：任意 $$t$$ 份可以恢复 $$s$$，少于 $$t$$ 份则不泄露关于 $$s$$ 的信息。这里的 “份” 指参与者持有的 shares，不是把秘密按位切开。

## 构造

在素数域 $$\mathbb{F}_p$$ 中选随机系数 $$a_1,\ldots,a_{t-1}$$，定义

$$f(x)=s+a_1x+a_2x^2+\cdots+a_{t-1}x^{t-1}\pmod p.$$

给参与者 $$i$$ 的份额是 $$(i,f(i))$$。要求 $$s\in\mathbb{F}_p$$，且使用的 $$x$$ 坐标互不相同；通常取 $$1,\ldots,n$$ 并保证 $$n<p$$。

已知任意 $$t$$ 个点就能唯一确定一个次数至多为 $$t-1$$ 的多项式，因此可以算出 $$f(0)=s$$。给定点 $$(x_i,y_i)$$，在 $$x=0$$ 处的拉格朗日插值为

$$s=f(0)=\sum_i y_i\prod_{j\ne i}\frac{-x_j}{x_i-x_j}\pmod p.$$

除法是在有限域里做的：分母要取模逆元，而不是做浮点除法。

## 一个最小的重构片段

下面代码只展示“给定至少 $$t$$ 个合法份额，求 $$f(0)$$”这一步。它假设 `prime` 是素数、坐标互异且分母非零；它不负责分发份额、验证参与者身份或处理恶意输入。

```python
def reconstruct_at_zero(shares, prime):
    """shares: iterable of (x, y) pairs over F_prime."""
    secret = 0
    for i, (xi, yi) in enumerate(shares):
        numerator = 1
        denominator = 1
        for j, (xj, _) in enumerate(shares):
            if i == j:
                continue
            numerator = numerator * (-xj) % prime
            denominator = denominator * (xi - xj) % prime
        lagrange_at_zero = numerator * pow(denominator, -1, prime) % prime
        secret = (secret + yi * lagrange_at_zero) % prime
    return secret
```

## 和 MPC 的关系

秘密分享可以作为多方计算协议里的数据表示方式：参与方分别持有份额，协议再设计如何在不公开单方输入的前提下计算目标函数。单纯的秘密分享本身不是完整的 MPC 协议；还要说明计算模型、通信轮次、对手能力，以及恶意行为是否被检测或容忍。

## 记住的边界

- 这里的安全性质依赖有限域和随机系数的正确选择。
- 代码片段面向教学和公式核对，不是经过安全审计的密码库。
- 参考资料的结果与具体 MPC 协议的安全保证不能直接画等号。


