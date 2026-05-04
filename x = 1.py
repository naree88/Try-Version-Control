import math

def calculate_pi_leibniz(terms=1000000):
    """Calculate Pi using the Leibniz formula."""
    pi = 0
    for i in range(terms):
        pi += ((-1) ** i) / (2 * i + 1)
    return pi * 4

if __name__ == "__main__":
    print("Hello, World!")
    print(f"Pi from math module: {math.pi}")
    
    terms = 1000000
    calculated_pi = calculate_pi_leibniz(terms)
    print(f"Calculated Pi using Leibniz formula ({terms:,} terms): {calculated_pi}")


print("This is a test of version control.")


print("This line was added in a new version.")