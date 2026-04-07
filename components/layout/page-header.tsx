type PageHeaderProps = {
  title: string;
  description: string;
};

export function PageHeader({ title, description }: Readonly<PageHeaderProps>) {
  return (
    <div className="mb-6 space-y-1">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
