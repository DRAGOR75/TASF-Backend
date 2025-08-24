import { db, pgClient } from '../database'
import { sql } from 'drizzle-orm'
import { convertKeysToCamelCase } from '../utils'

class CoachHelper {
  async getTop4CoachByMaxMedal(year) {
    const query = `
   WITH comp_details
AS (
	SELECT athlete_name
		,coach.coach_name
		,athletes.
	GROUP
		,sl_no
		,gold
		,silver
		,bronze
		,league_year
	FROM athletes_personal_info AS athletes
	LEFT JOIN LATERAL jsonb_array_elements_text(athletes.coach) AS coach_id ON TRUE
	LEFT JOIN coach ON coach.id = coach_id::uuid
	LEFT JOIN league_details AS medal ON medal.athlete_id = athletes.id
	WHERE league_year = '${year}' AND athletes.group = 'grassroot'
	)
SELECT coach_name,
	sum(gold+silver+bronze) as total_medals
FROM comp_details
WHERE  coach_name is not null
group by comp_details.coach_name
ORDER BY sum(gold+silver+bronze) DESC
LIMIT 4;`
    const rows = await pgClient.query(query)
    return convertKeysToCamelCase(rows.rows)
  }
}
export const coachHelper = new CoachHelper()
