/** Holds the place of a row of products while they load. */
export function ProductsFallback() {
  return (
    <div aria-hidden="true" className="shell py-16 lg:py-28">
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
        {["", "", "max-md:hidden", "max-lg:hidden"].map((visibility, index) => (
          <div key={index} className={`aspect-4/5 rounded-[1.5rem] bg-blush sm:rounded-[2rem] ${visibility}`} />
        ))}
      </div>
    </div>
  );
}
