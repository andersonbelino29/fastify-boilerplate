export const fileExtension = (str = "") => {
  const match = str.match(/\.[^/.]+$/);
  if (!match) {
    return;
  }
  const [extension] = match;
  return extension.slice(1, extension.length);
};
