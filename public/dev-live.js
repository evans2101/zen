const updates = new EventSource('/__alan/live');
let worker;

updates.onmessage = ({ data }) => {
  if (worker && worker !== data) {
    updates.close();
    window.location.reload();
    return;
  }
  worker = data;
};
