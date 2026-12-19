import { ArrowLeft } from '@gravity-ui/icons'
import { Button, Flex, Icon } from '@gravity-ui/uikit'
import { useLoaderData, useNavigate } from 'react-router-dom'

import { ROUTES } from '@/shared/config'

import type { athleteLoader } from '../model/athlete-loader'
import { AthletePersonalBests } from './AthletePersonalBests'
import { AthleteResults } from './AthleteResults'
import { AthleteSummary } from './AthleteSummary'

export function AthletePage() {
  const navigate = useNavigate()
  const { athlete, registrations, starts, bests } = useLoaderData<typeof athleteLoader>()

  const backButton = (
    <Button view="flat" onClick={() => navigate(ROUTES.athletes)}>
      <Icon data={ArrowLeft} />
      Все участники
    </Button>
  )

  return (
    <Flex direction="column" gap={4}>
      <div>{backButton}</div>
      <AthleteSummary athlete={athlete} registrations={registrations} />
      <AthletePersonalBests bests={bests} />
      <AthleteResults starts={starts} />
    </Flex>
  )
}
