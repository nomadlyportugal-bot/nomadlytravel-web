
import re

input_path = "/Users/fwancki/Documents/NomadlyAPP/safe_restore_FINAL_V3.sql"
output_path = "/Users/fwancki/Documents/NomadlyAPP/safe_restore_FINAL_V4.sql"

try:
    with open(input_path, 'r') as f:
        content = f.read()
except FileNotFoundError:
    # Fallback to V2 or full if V3 is not found (though it should be there)
    with open("/Users/fwancki/Documents/NomadlyAPP/safe_restore_full.sql", 'r') as f:
        content = f.read()

# Pattern: CREATE TRIGGER name ... ON table ...
# We want to replace it with:
# DROP TRIGGER IF EXISTS name ON table;
# CREATE TRIGGER name ...

def fix_trigger(match):
    trigger_block = match.group(0)
    trigger_name = match.group(1)
    table_name = match.group(2)
    return f"DROP TRIGGER IF EXISTS {trigger_name} ON {table_name};\n{trigger_block}"

# Regex explanation:
# CREATE TRIGGER (name)
# [any characters, non-greedy, including newlines]
# ON (table name)
# [any characters]
# ;
regex = r'CREATE TRIGGER ([a-zA-Z0-9_]+)\s+(?:BEFORE|AFTER|INSTEAD OF)\s+(?:INSERT|UPDATE|DELETE|TRUNCATE)(?:\s+OR\s+(?:INSERT|UPDATE|DELETE|TRUNCATE))*\s+ON\s+([a-zA-Z0-9_\.]+)(?:[\s\S]+?);'

content = re.sub(regex, fix_trigger, content, flags=re.IGNORECASE)

with open(output_path, 'w') as f:
    f.write(content)

print(f"Created {output_path}")
