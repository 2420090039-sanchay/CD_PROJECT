from ast_nodes import *

def generate_pseudocode(node):

    if isinstance(node, InputNode):
        return f"read {node.variable}"

    if isinstance(node, PrintNode):
        return f"print {node.value}"

    if isinstance(node, ArithmeticNode):
        return f"result = {node.left} {node.operation} {node.right}"

    if isinstance(node, IfNode):

        return f"""
if {node.left} {node.operator} {node.right}
    print {node.true_action}
"""

    if isinstance(node, IfElseNode):

        return f"""
if {node.left} {node.operator} {node.right}
    print {node.true_action}
else
    print {node.false_action}
"""

    if isinstance(node, LoopNode):

        return f"""
for i = 1 to {node.count}
    print {node.action}
"""

    return ""