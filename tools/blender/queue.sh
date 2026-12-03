#!/bin/bash
# usage: queue.sh "[ENV=val ...] script variant [out]" ...   renders serially
cd "$(dirname "$0")"
for job in "$@"; do env PD_SAMPLES=${PD_SAMPLES:-32} bash -c "set -- $job; envs=(); while [[ \$1 == *=* ]]; do envs+=(\$1); shift; done; env \${envs[@]} python3 pd_\$1.py \${@:2}" 2>&1 | grep -E "RENDERED|Error|Traceback"; done
echo QUEUE_DONE
