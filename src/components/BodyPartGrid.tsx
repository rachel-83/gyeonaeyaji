import { ButtonGrid } from './ButtonGrid'

// 인체 SVG 탭 지도로 교체할 경우 이 파일만 바꾸면 된다. 나머지 코드는 body_part 문자열만 안다.
export const BODY_PARTS = [
  '머리/얼굴',
  '목/어깨',
  '가슴/등',
  '팔/손',
  '배',
  '다리/발',
  '피부',
  '전신',
] as const

interface BodyPartGridProps {
  value: string | null
  onChange: (value: string) => void
}

export function BodyPartGrid({ value, onChange }: BodyPartGridProps) {
  return <ButtonGrid options={BODY_PARTS} value={value} onChange={onChange} />
}
