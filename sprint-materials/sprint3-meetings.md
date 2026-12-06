# Sprint Planning Meeting Minutes

* **Date:** November 23, 2026
* **Time:** 11:00 PM - 11:30 PM
* **Attendees:** Kedar Panchal, Evan Chang, Vihal Arumalla

---

## Meeting Summary

During this session, we planned sprint 3, running a game of planning poker to assign story points to the remaining tasks.

### Key Highlights
* **User Story Creation:** Created user stories for sprint 3 tasks including the predictive restocking model, an inventory history report, photos on the menu, and an accessibility pass.

# Scrum Meeting 1

* **Date:** December 1, 2026
* **Time:** 11:50 AM – 12:20 PM
* **Attendees:** Kedar Panchal, Evan Chang, Vihal Arumalla

## Meeting Summary

During this session, we went around the table on the first pieces of the prediction model and the inventory history report.

### Key Highlights
**Progress Made:** Kedar set up the `ml-model` project with uv. Vihal pushed a snapshot table, a backend endpoint, and a chart on the manager screen. Evan updated the sprint goals.
**Next Steps:** Kedar needs to finish the final training run and gets the network exported to ONNX.  Vihal needs to finish the chart and Evan needs to start on the mobile UI.
**Blockers:** The training data comes from the order history we generated in project 2, so several days are missing values. Kedar needs to fill those before the loss numbers mean anything.

# Scrum Meeting 2

* **Date:** December 2, 2026
* **Time:** 4:00 PM – 4:30 PM
* **Attendees:** Kedar Panchal, Evan Chang, Vihal Arumalla

## Meeting Summary

During this session, we reviewed the training results and the trouble Kedar was having getting the trained network into ONNX.

### Key Highlights
**Progress Made:** The model trains end to end. On the frontend, Vihal has the history report reading from the backend and is working through edge cases in the chart.
**Next Steps:** Kedar needs to add padding to the windowed dataset so the last few days of history can still form a full window. Vihal needs to finish the chart.
**Blockers:** There are concerns that the model may not fit in the limited RAM the Render deployment has.

# Scrum Meeting 3

* **Date:** December 4, 2026
* **Time:** 7:30 PM – 8:00 PM
* **Attendees:** Kedar Panchal, Evan Chang, Vihal Arumalla

## Meeting Summary

During this session, we went through everything that landed on the last day and what still needed testing.

### Key Highlights
**Progress Made:** Kedar trained the final model and uploaded it to Hugging Face. He also set up images in the frontend. Evan is also partway through making the UI mobile-friendly. Documentation is now published as a GitHub Pages site.
**Next Steps:** Evan aims to fix any accessibility concerns and the translation functionality.
**Blockers:** The model was deployed successfully, so none at this time.
