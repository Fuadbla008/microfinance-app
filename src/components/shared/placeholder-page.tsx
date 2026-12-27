export function PlaceholderPage({
  title,
  description,
  step,
}: {
  title: string
  description: string
  step: string
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <div className="border-2 border-dashed rounded-lg p-12 text-center">
        <p className="text-muted-foreground">
          This section will be implemented in <strong>{step}</strong>.
        </p>
      </div>
    </div>
  )
}