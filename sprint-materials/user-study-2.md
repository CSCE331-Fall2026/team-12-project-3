# User Study 1
## Study Goals
- Ensure that our reports (sales and predictive restocking) are understandable and actionable for managers.
- Ensure that customers can easily place orders for the items they want.
## Questions Asked
### Likert-scale
1. The sales report graphs were understandable.
2. It's easy to change the parameters of the sales report graph.
3. It's easy to understand when I need to restock an ingredient.
4. It's easy to understand how I can restock an ingredient or utensil.
5. It's easy to add the items I want to my order.
6. I know how to place an order for the items I want.
### Open-ended / interview
1. What is one thing you wanted to see added to the customer ordering side, if any?
## Participant Results & Observations
<!-- one block per participant / team member -->
### Participant A — [Manager/Customer] (session run by: [Kedar Panchal])
- Likert ratings:
1. Agree
2. Agree
3. Strongly Agree
4. Strongly Agree
5. Strongly Agree
6. Strongly Agree

- Notable quotes:
The user wants to see images matching the menu item, and a better description 
of sizes (confusion between small/medium/large).
The user also thought the non-applicable column for utensils was redundant.
- Observed behavior (hesitations, errors, friction):
The main observed behavior was that the participant was directly comparing
the current quantity and restock threshold to determine how much to restock.
They didn't notice the status indicator at all until they did so by accident 
when attempting to scroll down. They discovered a bug where restocking a 
utensil caused an error message to appear.

### Participant B - [Manager/Customer] (session run by: [Evan Chang])
- Likert ratings:
1. Agree
2. Agree
3. Strongly Agree
4. Strongly Agree
5. Agree
6. Strongly Agree
- Notable quotes:
The user was able to graph easily how to adjust the date and time of the 
displayed graph. They found the plus/minus system of the menu intuitive.
- Observed behavior (hesitations, errors, friction):
The user thought the non-applicable column for utensils was redundant.
The user wished the sales report graph allowed the manger to know what sales 
happen on each day, not just a total report of the entire time period. 
The user didn't understand what "ea" meant for the manager side

### Participant C - [Manager/Customer] {session run by: [Vihal Arumalla]}
- Likert ratings:
1. Strongly Agree
2. Agree
3. Strongly Agree
4. Agree
5. Strongly Agree
6. Strongly Agree
- Notable quotes:
The participant wanted a way to delete items from my order in the checkout screen.
The participant liked the new additions to the manager side, saying they were 
easy to use and informative.  They however did state that they would like the 
exact amount of revenue gained in a day by hovering over the corresponding 
point in the graph.
- Observed behavior (hesitations, errors, friction):
Took a second to understand how to change the date range for the sales report 
graph but once they understood it, they quickly could change it. They were slow 
to understand the restock forecast column and how it was calculated.

## Proposed Design Moves (prioritized)
| Priority | Proposed change | Evidence / justification | Sprint impact |
|----------|-----------------|--------------------------|---------------|
| 1 | Add images to the menu. | Participants A noticed that it was difficult to identify items when all of the placeholder images looked the same. | Medium (manual work finding images and updating database) |
| 2 | Remove restock forecast in utensils. | Participant B expressed confusion at the fact that every forecast was not applicable on utensils and were confused on how it was calculated overall. | Low (small UI change) |
| 3 | Hovering over a point in the sales report shows a tooltip for the sale for the day. | Participants B and C suggested this as a change to make understanding the sales report more intuitive. | Low (small UI change) |
