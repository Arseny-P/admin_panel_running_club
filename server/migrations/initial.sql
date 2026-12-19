CREATE TYPE club_role AS ENUM ('member', 'admin');
CREATE TYPE sex AS ENUM ('M', 'F');
CREATE TYPE surface AS ENUM ('road', 'track', 'trail', 'cross');
CREATE TYPE reg_status AS ENUM ('requested', 'confirmed', 'cancelled', 'finished', 'dnf', 'dns');

CREATE TABLE users (
  id bigserial PRIMARY KEY CHECK (id <= 9999999999),
  email text NOT NULL UNIQUE CHECK (email = lower(btrim(email)) AND length(email) > 3),
  password_hash text NOT NULL,
  role club_role NOT NULL DEFAULT 'member',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE athletes (
  id bigserial PRIMARY KEY CHECK (id <= 9999999999),
  user_id bigint UNIQUE REFERENCES users(id),
  full_name text NOT NULL CHECK (length(btrim(full_name)) > 0),
  birth_date date NOT NULL CHECK (isfinite(birth_date)),
  sex sex NOT NULL,
  joined_on date NOT NULL CHECK (isfinite(joined_on)),
  left_on date CHECK (isfinite(left_on)),
  CHECK (left_on IS NULL OR left_on >= joined_on)
);
CREATE TABLE membership_applications (
  id bigserial PRIMARY KEY CHECK (id <= 9999999999),
  user_id bigint NOT NULL REFERENCES users(id),
  full_name text NOT NULL CHECK (btrim(full_name) <> ''),
  birth_date date NOT NULL CHECK (isfinite(birth_date)),
  sex sex NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX membership_applications_by_user ON membership_applications (user_id, id DESC);
CREATE UNIQUE INDEX membership_applications_pending_user
  ON membership_applications (user_id) WHERE status = 'pending';

CREATE TABLE events (
  id bigserial PRIMARY KEY CHECK (id <= 9999999999),
  name text NOT NULL CHECK (length(btrim(name)) > 0),
  event_date date NOT NULL CHECK (isfinite(event_date)),
  location text NOT NULL DEFAULT '',
  distance_m integer NOT NULL CHECK (distance_m > 0),
  surface surface NOT NULL,
  elevation_gain_m integer NOT NULL DEFAULT 0 CHECK (elevation_gain_m >= 0),
  is_record_eligible boolean NOT NULL DEFAULT true,
  UNIQUE (name, event_date, distance_m)
);
CREATE TABLE event_registrations (
  id bigserial PRIMARY KEY CHECK (id <= 9999999999),
  event_id bigint NOT NULL REFERENCES events(id),
  athlete_id bigint NOT NULL REFERENCES athletes(id),
  status reg_status NOT NULL DEFAULT 'requested',
  bib_number text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, athlete_id)
);
CREATE INDEX registration_athlete_idx ON event_registrations(athlete_id);
CREATE TABLE results (
  id bigserial PRIMARY KEY CHECK (id <= 9999999999),
  registration_id bigint NOT NULL UNIQUE REFERENCES event_registrations(id),
  finish_time interval NOT NULL CHECK (finish_time > interval '0 seconds'
    AND extract(year FROM finish_time) = 0 AND extract(month FROM finish_time) = 0
    AND extract(epoch FROM finish_time) < (100 * 365.25 * 24 * 60 * 60)),
  place_overall integer CHECK (place_overall > 0),
  is_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE club_records (
  id bigserial PRIMARY KEY CHECK (id <= 9999999999),
  distance_m integer NOT NULL CHECK (distance_m > 0),
  surface surface NOT NULL,
  sex sex NOT NULL,
  result_id bigint NOT NULL REFERENCES results(id),
  record_time interval NOT NULL CHECK (record_time > interval '0 seconds'),
  set_on date NOT NULL CHECK (isfinite(set_on)),
  is_current boolean NOT NULL DEFAULT true,
  ratified_by bigint NOT NULL REFERENCES users(id)
);
CREATE UNIQUE INDEX current_record_nomination ON club_records(distance_m, surface, sex) WHERE is_current;
CREATE INDEX record_result_idx ON club_records(result_id);

CREATE FUNCTION check_finished_result() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE registration_key bigint;
BEGIN
  IF TG_TABLE_NAME = 'results' THEN
    registration_key := COALESCE(NEW.registration_id, OLD.registration_id);
  ELSE
    registration_key := COALESCE(NEW.id, OLD.id);
  END IF;
  IF EXISTS (
    SELECT 1 FROM event_registrations er
    WHERE er.id = registration_key AND
      ((er.status = 'finished') <> EXISTS (SELECT 1 FROM results r WHERE r.registration_id = er.id))
  ) THEN
    RAISE EXCEPTION 'Finished registration must have exactly one result' USING ERRCODE = '23514';
  END IF;
  RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER registration_result_consistency
AFTER INSERT OR UPDATE ON event_registrations DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION check_finished_result();
CREATE CONSTRAINT TRIGGER result_registration_consistency
AFTER INSERT OR UPDATE OR DELETE ON results DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION check_finished_result();
