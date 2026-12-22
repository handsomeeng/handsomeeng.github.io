"""Small educational demo of Shamir threshold secret sharing.

Assumptions: ``prime`` is prime, shares are delivered over an authenticated
channel, and participants follow the protocol. This is not verifiable secret
sharing and does not defend against malicious participants.
"""

from secrets import randbelow


def split(secret: int, threshold: int, participants: int, prime: int) -> list[tuple[int, int]]:
    """Return ``participants`` shares where any ``threshold`` recover secret."""
    if prime <= 2:
        raise ValueError("prime must be greater than 2")
    if not 1 <= threshold <= participants < prime:
        raise ValueError("require 1 <= threshold <= participants < prime")
    if not 0 <= secret < prime:
        raise ValueError("secret must be an element of F_prime")

    coefficients = [secret] + [randbelow(prime) for _ in range(threshold - 1)]
    shares = []
    for x in range(1, participants + 1):
        y = sum(coefficient * pow(x, degree, prime)
                for degree, coefficient in enumerate(coefficients)) % prime
        shares.append((x, y))
    return shares


def reconstruct(shares: list[tuple[int, int]], threshold: int, prime: int) -> int:
    """Recover f(0) by Lagrange interpolation over F_prime."""
    if prime <= 2:
        raise ValueError("prime must be greater than 2")
    if threshold < 1:
        raise ValueError("threshold must be positive")
    if len(shares) < threshold:
        raise ValueError("not enough shares for the threshold")
    xs = [x for x, _ in shares]
    if len(set(xs)) != len(xs):
        raise ValueError("share x-coordinates must be distinct")
    if any(not 0 < x < prime for x in xs):
        raise ValueError("share x-coordinates must be nonzero elements of F_prime")
    if any(not 0 <= y < prime for _, y in shares):
        raise ValueError("share y-values must be elements of F_prime")

    secret = 0
    for i, (xi, yi) in enumerate(shares):
        numerator = 1
        denominator = 1
        for j, (xj, _) in enumerate(shares):
            if i == j:
                continue
            numerator = numerator * (-xj) % prime
            denominator = denominator * (xi - xj) % prime
        coefficient_at_zero = numerator * pow(denominator, -1, prime) % prime
        secret = (secret + yi * coefficient_at_zero) % prime
    return secret


if __name__ == "__main__":
    prime = 101
    secret = 42
    shares = split(secret=secret, threshold=3, participants=5, prime=prime)
    recovered = reconstruct(shares[:3], threshold=3, prime=prime)
    print(f"shares: {shares}")
    print(f"recovered secret: {recovered}")


