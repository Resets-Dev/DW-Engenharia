import { company } from './content'

export default function BrandLink({ href }: { href: string }) {
  return <a className="brand" href={href} aria-label="DW Engenharia, início">
    <img src={company.monogram} alt="" width="54" height="54" fetchPriority="low"/>
    <span>DW<span className="brand-sub">Engenharia</span></span>
  </a>
}
