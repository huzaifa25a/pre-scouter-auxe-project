export function checkPagination() {
  // Select all elements with the class "AaVjTc"
  const elements = document.querySelectorAll('.AaVjTc');

  // Check if there are any elements and if any of them contain the text "Next"
  return Array.from(elements).some((element) =>
    element.textContent.includes('Next')
  );
}
