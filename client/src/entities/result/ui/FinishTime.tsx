import { Text } from '@gravity-ui/uikit'

import { formatDuration } from '@/shared/lib'

import type { Result } from '../model/types'

export function FinishTime({ result }: { result: Pick<Result, 'finishTimeSec'> }) {
  return <Text variant="code-2">{formatDuration(result.finishTimeSec)}</Text>
}
