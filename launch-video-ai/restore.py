import json
import os
import codecs

log_path = r'C:\Users\shiva\.gemini\antigravity\brain\5a214010-b867-4ce3-bfb0-09e5107a9995\.system_generated\logs\overview.txt'
with open(log_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

for line in lines:
    if 'write_to_file' in line and any(x in line for x in ['HeroScene.tsx', 'FeatureScene.tsx', 'BenefitScene.tsx', 'CTAScene.tsx']):
        try:
            data = json.loads(line)
            tool_calls = data.get('tool_calls', [])
            for call in tool_calls:
                if call.get('name') == 'write_to_file':
                    args = call.get('args', {})
                    target = args.get('TargetFile', '').strip('"')
                    content = args.get('CodeContent', '').strip('"')
                    
                    if target and content and any(x in target for x in ['HeroScene.tsx', 'FeatureScene.tsx', 'BenefitScene.tsx', 'CTAScene.tsx']):
                        # Decode the escaped newlines and quotes
                        decoded_content = codecs.decode(content, 'unicode_escape')
                        with open(target, 'w', encoding='utf-8') as out:
                            out.write(decoded_content)
                        print(f"Restored {target}")
        except Exception as e:
            print(f"Error parsing line: {e}")
