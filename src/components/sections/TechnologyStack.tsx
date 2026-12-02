const TechnologyStack = ({ technologies }: { technologies?: readonly string[] }) => {
  return (
    <div className="min-w-0">
      <h4 className="text-sm font-bold">Technology Stack</h4>
      {technologies?.length ? (
        <ul aria-label="Technology Stack" className="mt-2 flex flex-wrap gap-1.5">
          {technologies.map((technology) => (
            <li key={technology} className="max-w-full break-words rounded-full border border-ink-200 bg-ink-50 px-2.5 py-1 text-xs font-medium text-ink-700">
              {technology}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-ink-600">Technology information unavailable</p>
      )}
    </div>
  );
};

export default TechnologyStack;
