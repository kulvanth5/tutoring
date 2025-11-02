create table public.assessment_sessions (
  id uuid not null default gen_random_uuid (),
  tutor_id uuid not null,
  class_numbers integer[] not null,
  subjects text[] not null,
  total_questions integer not null,
  correct_answers integer not null,
  score numeric(5, 2) not null,
  status public.AssessmentStatus not null default 'IN_PROGRESS'::"AssessmentStatus",
  started_at timestamp without time zone not null,
  completed_at timestamp without time zone null,
  created_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  constraint assessment_sessions_pkey primary key (id),
  constraint assessment_sessions_tutor_id_fkey foreign KEY (tutor_id) references tutors (id) on update CASCADE on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists assessment_sessions_tutor_id_status_idx on public.assessment_sessions using btree (tutor_id, status) TABLESPACE pg_default;

create table public.classes (
  id uuid not null default extensions.uuid_generate_v4 (),
  tutor_id uuid null,
  student_id uuid null,
  guardian_id uuid null,
  subject character varying(100) not null,
  scheduled_at timestamp without time zone not null,
  duration_minutes integer not null,
  status character varying(20) null default 'scheduled'::character varying,
  meeting_link text null,
  class_notes text null,
  rating numeric(3, 2) null,
  feedback text null,
  created_at timestamp without time zone null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone null default CURRENT_TIMESTAMP,
  constraint classes_pkey primary key (id),
  constraint classes_guardian_id_fkey foreign KEY (guardian_id) references guardians (id),
  constraint classes_student_id_fkey foreign KEY (student_id) references students (id) on delete CASCADE,
  constraint classes_tutor_id_fkey foreign KEY (tutor_id) references tutors (id) on delete CASCADE,
  constraint classes_status_check check (
    (
      (status)::text = any (
        (
          array[
            'scheduled'::character varying,
            'ongoing'::character varying,
            'completed'::character varying,
            'cancelled'::character varying
          ]
        )::text[]
      )
    )
  )
) TABLESPACE pg_default;

create index IF not exists idx_classes_tutor_id on public.classes using btree (tutor_id) TABLESPACE pg_default;

create index IF not exists idx_classes_student_id on public.classes using btree (student_id) TABLESPACE pg_default;

create index IF not exists idx_classes_guardian_id on public.classes using btree (guardian_id) TABLESPACE pg_default;

create index IF not exists idx_classes_scheduled_at on public.classes using btree (scheduled_at) TABLESPACE pg_default;

create index IF not exists idx_classes_status on public.classes using btree (status) TABLESPACE pg_default;

create trigger update_classes_updated_at BEFORE
update on classes for EACH row
execute FUNCTION update_updated_at_column ();

create table public.feedbacks (
  id uuid not null default extensions.uuid_generate_v4 (),
  class_id uuid null,
  tutor_id uuid null,
  student_id uuid null,
  guardian_id uuid null,
  rating integer not null,
  feedback_text text null,
  feedback_type character varying(20) null default 'general'::character varying,
  is_anonymous boolean null default false,
  created_at timestamp without time zone null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone null default CURRENT_TIMESTAMP,
  constraint feedbacks_pkey primary key (id),
  constraint feedbacks_guardian_id_fkey foreign KEY (guardian_id) references guardians (id),
  constraint feedbacks_class_id_fkey foreign KEY (class_id) references classes (id) on delete CASCADE,
  constraint feedbacks_student_id_fkey foreign KEY (student_id) references students (id) on delete CASCADE,
  constraint feedbacks_tutor_id_fkey foreign KEY (tutor_id) references tutors (id) on delete CASCADE,
  constraint feedbacks_feedback_type_check check (
    (
      (feedback_type)::text = any (
        (
          array[
            'general'::character varying,
            'tutor'::character varying,
            'class'::character varying,
            'platform'::character varying
          ]
        )::text[]
      )
    )
  ),
  constraint feedbacks_rating_check check (
    (
      (rating >= 1)
      and (rating <= 5)
    )
  )
) TABLESPACE pg_default;

create index IF not exists idx_feedbacks_class_id on public.feedbacks using btree (class_id) TABLESPACE pg_default;

create index IF not exists idx_feedbacks_tutor_id on public.feedbacks using btree (tutor_id) TABLESPACE pg_default;

create index IF not exists idx_feedbacks_student_id on public.feedbacks using btree (student_id) TABLESPACE pg_default;

create index IF not exists idx_feedbacks_rating on public.feedbacks using btree (rating) TABLESPACE pg_default;

create trigger update_feedbacks_updated_at BEFORE
update on feedbacks for EACH row
execute FUNCTION update_updated_at_column ();

create table public.guardians (
  id uuid not null default extensions.uuid_generate_v4 (),
  user_id uuid null,
  relationship character varying(50) not null,
  emergency_contact character varying(20) null,
  created_at timestamp without time zone null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone null default CURRENT_TIMESTAMP,
  constraint guardians_pkey primary key (id),
  constraint guardians_user_id_fkey foreign KEY (user_id) references users (id) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_guardians_user_id on public.guardians using btree (user_id) TABLESPACE pg_default;

create trigger update_guardians_updated_at BEFORE
update on guardians for EACH row
execute FUNCTION update_updated_at_column ();

create table public.notifications (
  id uuid not null default extensions.uuid_generate_v4 (),
  user_id uuid null,
  title character varying(200) not null,
  message text not null,
  type character varying(20) null default 'general'::character varying,
  related_id uuid null,
  related_type character varying(50) null,
  is_read boolean null default false,
  created_at timestamp without time zone null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone null default CURRENT_TIMESTAMP,
  constraint notifications_pkey primary key (id),
  constraint notifications_user_id_fkey foreign KEY (user_id) references users (id) on delete CASCADE,
  constraint notifications_type_check check (
    (
      (type)::text = any (
        (
          array[
            'general'::character varying,
            'class'::character varying,
            'payment'::character varying,
            'system'::character varying,
            'reminder'::character varying
          ]
        )::text[]
      )
    )
  )
) TABLESPACE pg_default;

create index IF not exists idx_notifications_user_id on public.notifications using btree (user_id) TABLESPACE pg_default;

create index IF not exists idx_notifications_is_read on public.notifications using btree (is_read) TABLESPACE pg_default;

create index IF not exists idx_notifications_type on public.notifications using btree (type) TABLESPACE pg_default;

create trigger update_notifications_updated_at BEFORE
update on notifications for EACH row
execute FUNCTION update_updated_at_column ();

create table public.otp_verifications (
  id uuid not null default gen_random_uuid (),
  phone_number character varying(15) not null,
  otp_code character varying(6) not null,
  purpose character varying(30) not null default 'TUTOR_REGISTRATION'::character varying,
  is_used boolean not null default false,
  expires_at timestamp without time zone not null,
  created_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  constraint otp_verifications_pkey primary key (id)
) TABLESPACE pg_default;

create index IF not exists idx_otp_verifications_phone_purpose on public.otp_verifications using btree (phone_number, purpose) TABLESPACE pg_default;

create table public.payments (
  id uuid not null default extensions.uuid_generate_v4 (),
  class_id uuid null,
  tutor_id uuid null,
  student_id uuid null,
  guardian_id uuid null,
  amount numeric(10, 2) not null,
  currency character varying(3) null default 'INR'::character varying,
  status character varying(20) null default 'pending'::character varying,
  payment_method character varying(50) null default 'razorpay'::character varying,
  razorpay_payment_id character varying(255) null,
  razorpay_order_id character varying(255) null,
  razorpay_signature text null,
  refund_amount numeric(10, 2) null,
  refund_reason text null,
  payment_notes text null,
  created_at timestamp without time zone null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone null default CURRENT_TIMESTAMP,
  constraint payments_pkey primary key (id),
  constraint payments_class_id_fkey foreign KEY (class_id) references classes (id) on delete CASCADE,
  constraint payments_guardian_id_fkey foreign KEY (guardian_id) references guardians (id),
  constraint payments_student_id_fkey foreign KEY (student_id) references students (id) on delete CASCADE,
  constraint payments_tutor_id_fkey foreign KEY (tutor_id) references tutors (id) on delete CASCADE,
  constraint payments_status_check check (
    (
      (status)::text = any (
        (
          array[
            'pending'::character varying,
            'completed'::character varying,
            'failed'::character varying,
            'refunded'::character varying,
            'partially_refunded'::character varying
          ]
        )::text[]
      )
    )
  )
) TABLESPACE pg_default;

create index IF not exists idx_payments_class_id on public.payments using btree (class_id) TABLESPACE pg_default;

create index IF not exists idx_payments_tutor_id on public.payments using btree (tutor_id) TABLESPACE pg_default;

create index IF not exists idx_payments_student_id on public.payments using btree (student_id) TABLESPACE pg_default;

create index IF not exists idx_payments_guardian_id on public.payments using btree (guardian_id) TABLESPACE pg_default;

create index IF not exists idx_payments_status on public.payments using btree (status) TABLESPACE pg_default;

create trigger update_payments_updated_at BEFORE
update on payments for EACH row
execute FUNCTION update_updated_at_column ();

create table public.questions (
  id text not null default (gen_random_uuid ())::text,
  class_number integer not null,
  subject text not null,
  topic text null,
  question_text text not null,
  options jsonb not null,
  correct_answer text not null,
  difficulty public.QuestionDifficulty not null default 'MEDIUM'::"QuestionDifficulty",
  explanation text null,
  tags text[] null default '{}'::text[],
  is_active boolean not null default true,
  created_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  constraint questions_pkey primary key (id)
) TABLESPACE pg_default;

create index IF not exists questions_class_number_subject_idx on public.questions using btree (class_number, subject) TABLESPACE pg_default;

create index IF not exists questions_class_number_subject_topic_idx on public.questions using btree (class_number, subject, topic) TABLESPACE pg_default;

create index IF not exists questions_difficulty_idx on public.questions using btree (difficulty) TABLESPACE pg_default;

create table public.students (
  id uuid not null default extensions.uuid_generate_v4 (),
  user_id uuid null,
  grade_level character varying(50) null,
  subjects_needed text[] null,
  learning_goals text null,
  preferred_schedule jsonb null,
  guardian_id uuid null,
  created_at timestamp without time zone null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone null default CURRENT_TIMESTAMP,
  constraint students_pkey primary key (id),
  constraint fk_students_guardian foreign KEY (guardian_id) references guardians (id),
  constraint students_user_id_fkey foreign KEY (user_id) references users (id) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_students_user_id on public.students using btree (user_id) TABLESPACE pg_default;

create index IF not exists idx_students_guardian_id on public.students using btree (guardian_id) TABLESPACE pg_default;

create trigger update_students_updated_at BEFORE
update on students for EACH row
execute FUNCTION update_updated_at_column ();

create table public.tutor_assessments (
  id uuid not null default gen_random_uuid (),
  tutor_id uuid not null,
  question_id uuid not null,
  selected_answer character varying(10) null,
  is_correct boolean null,
  time_spent integer null,
  assessment_type public.AssessmentType not null default 'ONBOARDING'::"AssessmentType",
  created_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  constraint tutor_assessments_pkey primary key (id),
  constraint tutor_assessments_tutor_id_fkey foreign KEY (tutor_id) references tutors (id) on update CASCADE on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists tutor_assessments_tutor_id_assessment_type_idx on public.tutor_assessments using btree (tutor_id, assessment_type) TABLESPACE pg_default;

create table public.tutor_availability (
  id uuid not null default extensions.uuid_generate_v4 (),
  tutor_id uuid null,
  day_of_week integer not null,
  start_time time without time zone not null,
  end_time time without time zone not null,
  is_available boolean null default true,
  created_at timestamp without time zone null default CURRENT_TIMESTAMP,
  constraint tutor_availability_pkey primary key (id),
  constraint tutor_availability_tutor_id_fkey foreign KEY (tutor_id) references tutors (id) on delete CASCADE,
  constraint tutor_availability_day_of_week_check check (
    (
      (day_of_week >= 0)
      and (day_of_week <= 6)
    )
  )
) TABLESPACE pg_default;

create index IF not exists idx_tutor_availability_tutor_id on public.tutor_availability using btree (tutor_id) TABLESPACE pg_default;

create table public.tutor_onboarding (
  id uuid not null default gen_random_uuid (),
  tutor_id uuid not null,
  onboarding_status character varying(20) not null default 'PENDING'::character varying,
  assessment_score numeric(5, 2) null,
  assessment_attempts integer not null default 0,
  languages text[] null default '{}'::text[],
  current_occupation character varying(100) null,
  payout_preference character varying(20) not null default 'WEEKLY'::character varying,
  is_profile_complete boolean not null default false,
  created_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  constraint tutor_onboarding_pkey primary key (id),
  constraint tutor_onboarding_tutor_id_unique unique (tutor_id),
  constraint tutor_onboarding_tutor_id_fkey foreign KEY (tutor_id) references tutors (id) on update CASCADE on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_tutor_onboarding_tutor_id on public.tutor_onboarding using btree (tutor_id) TABLESPACE pg_default;

create index IF not exists idx_tutor_onboarding_status on public.tutor_onboarding using btree (onboarding_status) TABLESPACE pg_default;

create table public.tutors (
  id uuid not null default extensions.uuid_generate_v4 (),
  user_id uuid null,
  qualifications text[] not null,
  subjects text[] not null,
  hourly_rate numeric(10, 2) not null,
  experience_years integer null default 0,
  bio text null,
  availability_schedule jsonb null,
  rating numeric(3, 2) null default 0.00,
  total_classes integer null default 0,
  created_at timestamp without time zone null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone null default CURRENT_TIMESTAMP,
  constraint tutors_pkey primary key (id),
  constraint tutors_user_id_fkey foreign KEY (user_id) references users (id) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_tutors_user_id on public.tutors using btree (user_id) TABLESPACE pg_default;

create index IF not exists idx_tutors_subjects on public.tutors using gin (subjects) TABLESPACE pg_default;

create trigger update_tutors_updated_at BEFORE
update on tutors for EACH row
execute FUNCTION update_updated_at_column ();

create table public.users (
  id uuid not null default extensions.uuid_generate_v4 (),
  email character varying(255) not null,
  password_hash character varying(255) not null,
  role character varying(20) not null,
  first_name character varying(100) not null,
  last_name character varying(100) not null,
  phone character varying(20) null,
  profile_image_url text null,
  is_verified boolean null default false,
  is_active boolean null default true,
  created_at timestamp without time zone null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone null default CURRENT_TIMESTAMP,
  constraint users_pkey primary key (id),
  constraint users_email_key unique (email),
  constraint users_role_check check (
    (
      (role)::text = any (
        (
          array[
            'tutor'::character varying,
            'student'::character varying,
            'guardian'::character varying,
            'admin'::character varying
          ]
        )::text[]
      )
    )
  )
) TABLESPACE pg_default;

create index IF not exists idx_users_email on public.users using btree (email) TABLESPACE pg_default;

create index IF not exists idx_users_role on public.users using btree (role) TABLESPACE pg_default;

create index IF not exists idx_users_is_active on public.users using btree (is_active) TABLESPACE pg_default;

create trigger update_users_updated_at BEFORE
update on users for EACH row
execute FUNCTION update_updated_at_column ();

-- Create MessageType enum
DO $$ BEGIN
    CREATE TYPE "MessageType" AS ENUM ('TEXT', 'IMAGE', 'FILE', 'SYSTEM');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create conversations table
create table public.conversations (
  id uuid not null default gen_random_uuid(),
  tutor_id uuid not null,
  student_id uuid not null,
  last_message_at timestamp without time zone null,
  created_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  constraint conversations_pkey primary key (id),
  constraint conversations_tutor_id_fkey foreign KEY (tutor_id) references tutors (id) on delete CASCADE,
  constraint conversations_student_id_fkey foreign KEY (student_id) references students (id) on delete CASCADE,
  constraint idx_conversations_tutor_student_unique unique (tutor_id, student_id)
) TABLESPACE pg_default;

create index IF not exists idx_conversations_tutor_id on public.conversations using btree (tutor_id) TABLESPACE pg_default;
create index IF not exists idx_conversations_student_id on public.conversations using btree (student_id) TABLESPACE pg_default;
create index IF not exists idx_conversations_last_message_at on public.conversations using btree (last_message_at) TABLESPACE pg_default;

create trigger update_conversations_updated_at BEFORE
update on conversations for EACH row
execute FUNCTION update_updated_at_column ();

-- Create messages table
create table public.messages (
  id uuid not null default gen_random_uuid(),
  conversation_id uuid not null,
  sender_id uuid not null,
  sender_role character varying(20) not null,
  content text not null,
  message_type "MessageType" not null default 'TEXT'::"MessageType",
  is_read boolean not null default false,
  read_at timestamp without time zone null,
  created_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  updated_at timestamp without time zone not null default CURRENT_TIMESTAMP,
  constraint messages_pkey primary key (id),
  constraint messages_conversation_id_fkey foreign KEY (conversation_id) references conversations (id) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_messages_conversation_id on public.messages using btree (conversation_id) TABLESPACE pg_default;
create index IF not exists idx_messages_sender_id on public.messages using btree (sender_id) TABLESPACE pg_default;
create index IF not exists idx_messages_created_at on public.messages using btree (created_at) TABLESPACE pg_default;
create index IF not exists idx_messages_is_read on public.messages using btree (is_read) TABLESPACE pg_default;

create trigger update_messages_updated_at BEFORE
update on messages for EACH row
execute FUNCTION update_updated_at_column ();