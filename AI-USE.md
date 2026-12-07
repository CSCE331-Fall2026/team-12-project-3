# AI Usage

## 1. Updating Javadocs for InventoryManager and Ingredient

**Prompt:** Update the javadoc comments in InventoryManager.java and Ingredient.java in the managerbackend package to be accurate and reflect the current interface and functionality. Do not expose the internal workings of the functions in these javadoc comments, only what the API consumer needs to know.

**Output:** The result of commit ID `bf517e3`.

## 2. Updating OrderManager to match InventoryManager API changes

**Prompt:** Move the DatabaseConnector class to common and make OrderManager implement the DatabaseConnector abstract class. Then, refactor OrderManager to match the design style of the InventoryManager, and make it such that every function returns the result of the SQL statement instead of updating something in the internal state.

**Output:** The result of commit ID `594b743`.

## 3. Pruning Dead Methods of Model Classes

**Prompt:** Some of the classes (not the Manager ones) used in the cashierbackend and managerbackend packages contain methods not used by their respective managers. Prune these.

**Output:** The result of commit ID `3d7df4f`.

## 4. Pruning Dead Classes

**Prompt:** Prune any dead classes not used by the Managers as well. 

**Output:** The result of commit ID `16f7876`.

## 5. Updating Backend Docstrings

**Prompt:** A lot of the docstrings are outdated. Make them up to date, and only include information a package consumer would need to know. Do not include information about implementation details, unless they cause a side effect a consumer would need to know.

**Output:** The result of commit ID `317297`.

## 6. Documenting InventoryController

**Prompt:** Add docstrings to the undocumented functions in InventoryController and InventoryManager, and document InventoryController.

**Output:** The result of commit ID `9c069d1`.

## 7. Explicit Throwing in InventoryManager

**Prompt:** For all methods in InventoryManager that throw e, designate that they throw SQLException and document it accordingly in the docstring.

**Output:** The result of commit ID `f41fc5d`.

## 8. Model Class Refactor

**Prompt:** Refactor the managers such that the model classes (Ingredient, MenuItem, etc.) are stored in their own "models" package. Some models may be duplicated across cashierbackend and managerbackend, so merge them into one that contains all functionality both Manager classes need and remove any uneeded functionality. Fix any import and other errors that may arise as a result of this.

**Output:** The result of commit ID `e95bc56`.

## 9. Documentation of Request Models

**Prompt:** Add docstrings to undocumented classes, records, methods, and enum elements such that mvn javadoc:javadoc yields no errors.

**Output:** The result of commit ID `028c762`.

## 10. Order Manager Standardization

**Prompt:**  Completely refactor OrderManager to match the style of MenuItemManager and InventoryManager. Categorized strings should be made enums instead (like menu item categories), and ensure the SQL queries match the intent of the functions (e.g., getting the most popular items should rank items by popularity). Check against init.sql for the database schema. Caught SQLExceptions should be logged with ExceptionLogger and rethrown. Extract PlacedOrder into its own class in models called Order instead of making it a nested class.

**Output:** The result of commit ID `4fd4d0e`.

## 11. Document CustomerMenuItemController

**Prompt:** Document all undocumented classes and methods. Ensure the documentation styles match that of InventoryManager.
 
**Output:** The result of commit ID `d7f5daa`. 

## 12. Meeting Minutes
**Prompt:** Format the meeting minutes to look nice in markdown.
**Output:** `sprint-materials/sprint1-meetings.md`

## 13. Reorganize Backend

**Prompt:** Move all *Manager classes in the backend in the *backend packages to their own unified package called managers, and update imports accordingly.

**Output:** The result of commit ID `42c58f9`.

## 14. Document Authentication

**Prompt:** Add docstrings to all undocumented classes such that mvn javadoc:javadoc yields no errors. Ensure that the documentation doesn't expose implementation details unless there's a state change an API consumer would need to know about.

**Output:** The result of commit ID `da62374`.

## 15. Swagger UI

**Prompt:** Add the necessary Swagger annotations to all of the endpoints in App describing them in accordance to the docstrings for the corresponding methods such that an API consumer knows how to use the API. Reference the Javalin OpenAPI plugin documentation online for reference:https://javalin.github.io/javalin-openapi/introduction/setup.html

**Output:** The result of commit ID `4d6cbf5`.

## 16. String Substitution Refactor

**Prompt:** Refactor the *Manager classes in the backend to use string substitution (using JDBC's inbuilt functionality for statements to do this) instead of string concatenation.

**Output:** The result of commit ID `7820cf6`.

## 17. Further OpenAPI Documentation

**Prompt:** Add swagger documentation for the undocumented endpoint in InventoryController in the backend. Format the documentation just like the other endpoint documentation.

**Output:** The result of commit ID `a8e436a`.

## 18. Update Documentation

**Prompt:** Update the documentation to reflect the changes made in the backend. Ensure that the documentation is accurate and up to date.

**Output:** The result of commit ID `cfd350c`.

## 19. Refactor frontend 

**Prompt(s):** 
"Take a look at the files in the frontend/src directory. How could the those files be broken up to improve readability?"
"clarifying prompts"

**Output:** The result of commit ID `8ece14e`.


## 20. Update Documentation for New Serializability

**Prompt:** Ensure OrderRequest is serlializable and that the OpenAPI and javadoc docs are up to date for OrderRequest and the ordering flow in the backend.

**Output:** The result of commit ID `212c1e6`.


## 21. Order menu creation

**Prompt:** 
Design a 2-Page ordering UI for the customer. 
Page 1:Main order menu
Have the following tabs:Popular, Entrees, sides, appetizers, and drinks. This will pull from the backend for a list for each tab
Allow the user to add and subtract each item into the menu
have a section of the screen dedicated to having a running total of the order, including its price
have dummy images for each of the menu items
Page 2:Checkout - view their total order, select their tip amount, and choose payment method (Card, dining dollars)

**Output:** The result of commit ID `70f8337`.

## 22. Mobile order menu creation

**Prompt:**
start over again for the mobile format:
- tabs at the top with the topics. this will stay on screen as we scroll down. Clicking a tab will move the scrollable menu down to that section
- below that there will be a scrollable area, where each topic and its menu items will be displayed.
- below that, there is a row that shows the number of items selected, the subtotal, and the view order button, that will go to the checkouot screen

**Output:** The result of commit ID `70f8337`.


## 23. Update Frontend ReadMe

**Prompt:** 
Create a ReadMe file that explains how the general design flow of the frontend

**Output:** The result of commit ID `70f8337`.

## 24. Create Changelog

**Prompt:** Edit CHANGELOG.md into two sections. The first should summarize the changes and commits made (in a bulleted list, only covering the main features/highlights) up to the sprint 1 tag. The second should do the same up to the sprint 2 tag.
**Output:** The result of commit ID `9ab939`.

## 25. Deduplicate Backend Methods

**Prompt:** Deduplicated duplicate forecasted methods in the backend (ones that are not the daysUntil* methods) and refactor the frontend accordingly.
**Output:** The result of commit ID `c47b0a2`.

## 26. Document ML Model Training Code

**Prompt:** Document all functions and classes in the ml-model folder. The documentation should follow Google-style Python docstring conventions and only expose enough information that an API consumer would need to know. Follow PEP-8 formatting guidelines when writing these docstrings.

**Output:** The result of commit ID `a6a8be5`.

## 27. Add ONNX Runtime to Java Backend

**Prompt:** Revise the daysUntilRestock method to instead use the .onnx restock predictor model. Read the ml-model folder to understand how it accepts inputs. The function should accept the last 7 days of input data for each ingredient being queried, generate 7 days of data for the ingredients, and then find the average rate of change to extrapolate the number of days until an item hits its restock threshold. Refer to the Dockerfile to see how the path to the ml model is passed to the java app. The ONNX runtime is in the pom.xml, so refer that for the version to use. Leave utensil restock prediction as-is.

**Output:* The result of commit ID `51115ad`.

## 28. Scrape and Add Images for Menu Items

**Prompt:** Extract all images from this site and add corresponding images as a field for each menu item in init.sql: https://www.pandaexpress.com/our-food. Make the image field nullable. Also then make the MenuItem object returned by Javalin API endpoints contain a String field for the image URL. Then make the frontend customer ordering side use these images instead pulled from the backend (from the MenuItem object). If the image is null, stick to using the current placeholder.

**Output:** The result of commit ID `155c492`.

## 29. Sphinx Docs Refactor

**Prompt:** Refactor the Python docs to be sphinx-style in the ml-model folder.

**Output:** The result of commit ID `35f1cad`.

## 30. Add Documentation to CI

**Prompt:** Generate a GitHub Actions workflow that publishes documentation to GitHub Pages on a push to main. the documentation should synthesize the HTML generated by the Javadocs in the backend as well as the Sphinx documentation in the ml-model folder. Since Sphinx conf.py and other necessary configurations do not exist in ml-model, create those as well. The main page of the GitHub Pages site should provide links to go to the ml-model or backend documentation, which are served at seperate pages. Any necessary configuration files not belonging to the backend, standard GitHub actions file path, or ml-model folder should go inside a top-level docs folder in the repository.

**Output:** The result of commit ID `77f4456`.

## 31. Link Each Documentation Page to Home

**Prompt:** Now make the Sphinx docs and Javadocs link back to the main page.

**Output:** The result of commit ID `7a440aa`.

## 32. Add Frontend Documentation to CI

**Prompt:** Use JSDoc and BetterDocs to document all of the frontend functions. Document them so an API consumer would have everything they need to know to understand teh functions, classes, and components, but do not reveal implementation details. Then add the frontend JSDocs as another, third page to the GitHub pages main page. Make sure that there's a link to navigate back to the GitHub pages main page.

**Output:** The result of commit ID `321e880`.
