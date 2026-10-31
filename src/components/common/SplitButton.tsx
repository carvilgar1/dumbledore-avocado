import { Icon } from './Icon'

type QuickAction = {
  label: string
  title: string
  disabled?: boolean
  onClick: () => void
}

type SplitButtonProps = {
  label: string
  title?: string
  disabled?: boolean
  onClick: () => void
  quick?: QuickAction
}

// Optional one-click shortcut joined to the full action, so both read as one control.
export function SplitButton({ label, title, disabled, onClick, quick }: SplitButtonProps) {
  return (
    <span className="split-button" data-single={!quick || undefined}>
      {quick ? (
        <button
          type="button"
          className="split-button__quick"
          onClick={quick.onClick}
          disabled={quick.disabled}
          aria-label={quick.title}
          title={quick.title}
        >
          <Icon name="bolt" />
          {quick.label}
        </button>
      ) : null}
      <button type="button" className="split-button__main" onClick={onClick} disabled={disabled} title={title}>
        {label}
      </button>
    </span>
  )
}
