from ast_nodes import *

temp_count = 1

def generate_tac(node):

    global temp_count

    if isinstance(node, InputNode):
        return f"read {node.variable}"

    if isinstance(node, PrintNode):
        return f"print {node.value}"

    if isinstance(node, ArithmeticNode):

        temp = f"t{temp_count}"
        temp_count += 1

        return f"{temp} = {node.left} {node.operation} {node.right}"

    if isinstance(node, IfNode):

        return f"""
if {node.left} {node.operator} {node.right} goto L1
goto L2

L1:
print {node.true_action}

L2:
"""

    if isinstance(node, IfElseNode):

        return f"""
if {node.left} {node.operator} {node.right} goto L1
goto L2

L1:
print {node.true_action}
goto L3

L2:
print {node.false_action}

L3:
"""

    if isinstance(node, LoopNode):

        return f"""
i = 1

L1:
if i > {node.count} goto L2

print {node.action}

i = i + 1
goto L1

L2:
"""

    return ""