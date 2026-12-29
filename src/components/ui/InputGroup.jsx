export function InputGroup({ children }) {
  return (
    <div data-slot="input-group" className="flex min-h-11 w-full min-w-0 items-stretch rounded-md border border-field-border bg-background
      shadow-sm transition-[border-color,box-shadow] has-[[data-slot=input-group-control]:focus-visible]:border-link
      has-[[data-slot=input-group-control]:focus-visible]:ring-2 has-[[data-slot=input-group-control]:focus-visible]:ring-link/35 motion-reduce:transition-none">
      {children}
    </div>
  )
}

export function InputGroupInput(props) {
  return <input data-slot="input-group-control" className="w-full min-w-0 flex-1 bg-transparent pe-2 text-foreground outline-none
    placeholder:text-muted focus-visible:outline-none" {...props} />
}
