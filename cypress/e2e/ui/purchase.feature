Feature: Purchase flow
  As a Swag Labs customer
  I want to buy products from the inventory
  So that I can place an order

  Scenario: Standard user buys two different products
    Given I am logged in as "standard_user"
    When I add 2 different products to the cart
    Then the cart badge shows 2
    When I go to the cart
    Then the cart lists the added products with a quantity of 1 each
    When I check out with my customer details
    Then the order overview lists the added products and their item total
    When I complete the purchase
    Then I see the confirmation message "Thank you for your order!"
    And my cart is empty
