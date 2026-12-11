# Implementation Notes

## 1. What I changed
- Bug fixes:
I noticed a bug in the application, when I clicked on a CR in the list, the details section on the right didn't update. The list item were calling the function to update the state, it was using an EventEmitter<String>. But, the details component was not calling its load function again to get the details of the new selected CR. I used ngOnChanges() function built into Angular, which is called whenever a change is detected. I check if the change was the CR id and call the load() function to get the new details.

- Task 0:
There is one screen on the left we have the CR list and the details of the selected CR on the right. State management is done using the Angular EventEmitter, it's used for the selected CR. but for the selected user the app is reloaded and the user is using SessionService and is injected as a dependency, the Mock API is also injected

- Task 1:
I updated the boolean for the changed check. before it only checked the price, i updated it to also check the quantity of the items
I added a function that checks the user's policies and looks for approver policy "cr_a_o", it also checks that the org code matches the CR, i then used that function in canApprove() and canReject() functions to disable the buttons for users who don't have permission

- Task 2:
The filter dropdown was already created, I just updated visibleRows() to filter the rows based on the status dropdown value.
First it will not change the rows if status chosen is "ALL", else it will modify the array using filter() function to only return the rows matching the chosen status

- Task 3:
I used the sort() function in TypeScript to sort the timeline from oldest to newest. The dateTime is stored as an ISO string so I didn't need to convert it to number or dateTime object I could just compare the strings directly, I used localeCompare() function.
I added a function that checks the user's policies and looks for approver policy "cr_a_o", it also checks that the org code matches the CR, i then used that function in canApprove() and canReject() functions to disable the buttons for users who don't have permission.
For the reason validation, I used the existing <p> tag with error text, I used the built-in Angular form validator and added it to the form control. The button was already coded to disable itself when the form control is invalid
I added the code to approve the CR. I also added a new button to test approve fail, I called the approve() function in the mock API. if the request is successful then I call the load function in the component to get the new details from the API. I also added an EventEmitter so that I can refresh the CR list as well with the new details. I connected the emitter in the app.component.html template. if the request fails I use the pre-made action error <p> tag in the template to show the error
For the reject code I used a similar method as the approve. Also I check if the reason for rejection validator is good.
I also added a button to test CR reject fail
Then I added buttons to test slow API responses. I used the existing submitting variable and then added processing text to the page that shows if submitting, the buttons were already coded to disable themselves if submitting is true.

- Task 5:
I added a test to check the status filter. I change the filter value in the test and then check that all the CRs have the selected status
Second test that I added was to test the CR details not updating bug, it will change the CR from the list. And then check if the details section has changed
Added test to make sure the reject CR button is disabled when the reason is empty
Added test to check Reject is working when you add a reason, and then the page is updated with the new information
Then I added a test for approving the CR. it clicks the approve button and then checks that the status changed to APPROVED

## 2. Component & state model
- We have the list screen and the details screen, they both use ViewState. in the list screen receives the data from the mock API through the load() function which is called on component initilization, and then we set the state variable to error or loaded with the data, the template uses *ngFor="let cr of visibleRows" to call the visibleRows function and load and iterate through the rows and render them in the DOM
- The details view also calls a load() function when the component is initialized, in the details template *ngFor="let row of diff" is used to load the diff rows, and similarly *ngFor="let entry of timeline" is used for loading the timeline into the template. the approve button uses [disabled]="!canApprove || submitting" to disable the button if canApprove returns false or submitting is true. The reject button uses a similar method to block access

## 3. Invariants I keep
| Invariant | How / where |
|---|---|
| rejected CR always has reason | The reject button is disabled if the reason textfield is empty |
| Only pending_approval can be updated | Approve and reject buttons are disabled for different statuses |
| Only users with approve policy can approve and reject | Approve and reject buttons are disabled based on the user's policy |
| Timeline is ordered chronologically | the array is sorted before being rendered to the DOM |


## 4. Testing strategy
- I added tests for all my changes. I tested the approve buttons with the fail and the slow version. I tested that error and loading messages show correctly
- I focused on testing by using the DOM elements to make sure they are also working and not just the functions

## 5. Assumptions
- I chose to add extra buttons in the CR details to test the API fail and slow API responses
- I chose to use the existing <p> to show the API fail error message, and I added a second tag for the loading indicator for the slow API responses
- Also there were no instructions about the bug with the CR list. I fixed it.
- I noticed the delta of the total cost of the CR at the top and I thought that it would be good to also show the delta of the price of each SKU. I only needed to change the template to add this feature since the data needed is already there

## 6. Where I used AI
- I used AI to fix the bug with the CR list, it implemented an EventEmitter to change the CR in the details section when you click on a CR in the list
- I used AI to implement the EventEmitter that refreshes the CR list when it's status is updated
- I used AI to create the test for the changing the selected CR. to make sure the bug is fixed for real

## 7. What I'd improve with more time
- I would add an animated loading indicator to the approve and reject buttons
- I would add an animated skeleton the list and details when they are loading
- I would add colors to the CR statuses