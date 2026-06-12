import Card from './Card';

/**
 * Feature grid displaying cards in a responsive grid layout
 */
export default function FeatureGrid({
  features,
  columns = 3,
  className = '',
}) {
  const gridClass = [
    'feature-grid',
    columns === 2 ? 'feature-grid-2' : '',
    columns === 4 ? 'feature-grid-4' : '',
    'stagger-children',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={gridClass}>
      {features.map((feature, index) => (
        <Card
          key={index}
          icon={feature.icon}
          title={feature.title}
          description={feature.description}
        />
      ))}
    </div>
  );
}
