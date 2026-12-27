# Test cases

IDs match the test titles, so a failing test in the report leads straight here.

## Storefront API ([`tests/api`](../tests/api))

| ID | Case | Expected |
|---|---|---|
| TC-API-01 | Query the shop with a valid token | HTTP 200, shop name, 3-letter currency code |
| TC-API-02 | Query without a token while the store is password protected | No data; error `Online Store channel is locked.` |
| TC-API-03 | Query a field that doesn't exist | No data; error names the field and type |
| TC-API-04 | Query with an invalid token | HTTP 401 |
| TC-API-05 | List the catalog | Every product has a URL-safe handle, a title, a price of 0 or more and at least one variant |
| TC-API-06 | Look up a product by handle | Same data as its catalog entry |
| TC-API-07 | Look up an unknown handle | `product: null`, no error |
| TC-API-08 | Page through products with a cursor | The second page repeats no product from the first |
| TC-API-09 | Create a cart with one line | Quantity 1, subtotal equals the variant price, HTTPS checkout URL |
| TC-API-10 | Change the line quantity to 3 | Subtotal is 3 × the price |
| TC-API-11 | Remove the only line | Empty cart |
| TC-API-12 | Apply `QA10` to a cart | Code applicable; discount is 10 % of the subtotal, within a cent per line |
| TC-API-13 | Apply an unknown code | Code kept but not applicable; no discount |
| TC-API-14 | Add a variant ID that doesn't exist | Error reported, no cart created |
| TC-API-15 | Add a quantity of 0 | Nothing in the cart |

## Theme ([`tests/storefront`](../tests/storefront)), in 5 browsers

| ID | Case | Expected |
|---|---|---|
| TC-UI-01 | Open a product page | Title and price match the Storefront API; Add to cart enabled |
| TC-UI-02 | Choose another variant | Its option is checked; URL and the form's variant ID change to it |
| TC-UI-03 | Open a sold-out product | Button reads "Sold out" and is disabled |
| TC-UI-04 | Open a product with a compare-at price | Compare-at price struck through, sale price, Sale badge |
| TC-UI-05 | Add to cart from the product page | Cart drawer opens with the product; header shows 1 item |
| TC-UI-06 | Open the cart with one line | Quantity 1; subtotal equals the price |
| TC-UI-07 | Press + on a line | Quantity 2; subtotal doubles |
| TC-UI-08 | Type quantity 3 | Subtotal is 3 × the price |
| TC-UI-09 | Remove the only line | "Your cart is empty" |
| TC-UI-10 | Search "snowboard" | The result count matches the products listed |
| TC-UI-11 | Search a term with no matches | "No results found for …"; no products |
| TC-UI-12 | Type in the header search | Product suggestions appear |

## Checkout ([`tests/checkout`](../tests/checkout)), Chromium

| ID | Case | Expected |
|---|---|---|
| TC-CO-01 | Open checkout with 2 units | Product and subtotal shown |
| TC-CO-02 | Pay with an empty form | Errors for email, last name, address, city and ZIP code; still in checkout |
| TC-CO-03 | Apply `QA10` | Code shown; discount of 10 % of the subtotal |
| TC-CO-04 | Apply an unknown code | Error asks for a valid discount code |
| TC-CO-05 | Enter a US address | Standard and Express rates offered |
| TC-CO-06 `@orders` | Pay with Bogus card `1` | Thank-you page |
| TC-CO-07 `@orders` | Pay with Bogus card `2` | Payment error; no thank-you page |
