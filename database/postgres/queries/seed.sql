-- before migration talbes

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION pgcrypto;
CREATE TYPE gender AS ENUM ('male', 'female', 'other');



-- after migration run 
INSERT INTO user_roles (id,role)
VALUES 
  (1,'user'),
  (2,'coach'),
  (3,'admin');

-- add admin


DO $$ 
DECLARE 
    new_user_id uuid;
    admin_role_id INT;
BEGIN
    INSERT INTO user_auth (username, password)
    VALUES ('tsafadmin24', '$2b$10$plYvmJ.ks3g5cztl1L2EhOokfafYCKYGHuJhNjlMQo4RgKziYo2qm')
    RETURNING id INTO new_user_id;
    SELECT id INTO admin_role_id
    FROM user_roles
    WHERE role = 'admin';
	 IF admin_role_id IS NULL THEN
        RAISE EXCEPTION 'Admin role ID not found. Please check the role_name in the role table.';
    END IF;
    INSERT INTO user_role_mapping (user_id, role_id)
    VALUES (new_user_id, admin_role_id);
END $$;