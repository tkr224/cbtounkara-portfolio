import { VoyageMobile } from "./VoyageMobile";
import { VoyagePC } from "./VoyagePC";

/** L'ouverture du site : une version longue sur ordinateur, une courte sur téléphone. Le CSS n'en montre qu'une. */
export function Voyage() {
  return (
    <>
      <VoyagePC />
      <VoyageMobile />
    </>
  );
}
