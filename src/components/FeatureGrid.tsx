import { Card } from './Card'

type Feature = {
  title: string
  description: string
  icon: string
}

type FeatureGridProps = {
  features: Feature[]
  columns?: 2 | 3 | 4
}

export function FeatureGrid({ features, columns = 3 }: FeatureGridProps) {
  return (
    <div className={`grid grid--${columns}`}>
      {features.map((feature) => (
        <Card key={feature.title} icon={feature.icon}>
          <h3>{feature.title}</h3>
          <p>{feature.description}</p>
        </Card>
      ))}
    </div>
  )
}
