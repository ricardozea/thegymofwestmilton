import LoaderBarbell from './loader-barbell'

export default function Preloader() {
  return (
    <div className="tgwm-loader" role="status" aria-live="polite">
      <LoaderBarbell />
    </div>
  )
}
