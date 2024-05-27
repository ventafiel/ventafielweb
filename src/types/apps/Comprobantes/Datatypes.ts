type AvatarSkin = 'filled' | 'light' | 'light-static' | undefined
type AvatarColor = 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success' | undefined

export type DataTypes2 = {
  title: string
  subtitle: string
  trendNumber: number
  trend?: 'positive' | 'negative'
  avatarSkin: AvatarSkin
  avatarSize: number
  avatarColor: AvatarColor
  avatarIconSize: number
  avatarIcon: string
}
