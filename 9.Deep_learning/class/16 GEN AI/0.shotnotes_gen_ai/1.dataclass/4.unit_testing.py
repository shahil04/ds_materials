# Unit tests and debugging

# Unit tests and debugging

example of unit tests and debugging—the highlighted topic from Module M0.1 on the AI Engineering Roadmap—using a small helper function that calculates a discount.1. The Code Under Test (pricing.py)Suppose you have a function that applies a percentage discount to an item's price:Pythondef apply_discount(price: float, discount_pct: float) -> float:
    if price < 0:
        raise ValueError("Price cannot be negative")
    return round(price * (1 - discount_pct / 100), 2)
2. Unit Tests with pytest (test_pricing.py)A unit test checks a small, isolated piece of logic against expected inputs, edge cases, and errors so changes don't silently break behavior.Pythonimport pytest
from pricing import apply_discount


def test_standard_discount():
    assert apply_discount(200.0, 15.0) == 170.0


def test_zero_discount():
    assert apply_discount(99.99, 0.0) == 99.99


def test_negative_price_raises_error():
    with pytest.raises(ValueError, match="Price cannot be negative"):
        apply_discount(-50.0, 10.0)
Run it from your terminal with pytest (or uv run pytest if managing the environment with uv, as covered in the same module).3. Debugging a Failing TestSuppose someone introduces a bug by writing price * (1 + discount_pct / 100) (adding the discount instead of subtracting). When you run pytest, you get a stack trace (traceback):Plaintext>       assert apply_discount(200.0, 15.0) == 170.0
E       assert 230.0 == 170.0

test_pricing.py:6: AssertionError
Here is how you trace and fix it:Read the stack trace from bottom to top: The assertion failed because apply_discount(200.0, 15.0) returned 230.0 instead of 170.0.Inspect state with logs or a breakpoint: Add a log statement or insert breakpoint() inside apply_discount to pause execution and inspect price, discount_pct, and the intermediate calculation.Fix and re-run: Change + back to -, re-run pytest, and confirm all tests pass.