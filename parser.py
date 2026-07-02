from ast_nodes import *

ADD_WORDS = ["add", "sum", "plus", "addition"]
SUB_WORDS = ["subtract", "minus", "difference"]
MUL_WORDS = ["multiply", "product", "times"]
DIV_WORDS = ["divide", "quotient"]


def parse(sentence):

    sentence = sentence.lower().strip()
    words = sentence.split()

    # INPUT

    if (
        sentence.startswith("take input")
        or sentence.startswith("read")
        or sentence.startswith("input")
    ):
        return InputNode(words[-1])

    # PRINT

    if sentence.startswith("print") or sentence.startswith("display"):
        return PrintNode(words[-1])

    # LOOP

    if sentence.startswith("repeat"):

        count = words[1]
        action = words[-1]

        return LoopNode(count, action)

    # IF ELSE

    if sentence.startswith("if") and "otherwise" in words:

        left = words[1]
        right = words[5]

        true_action = words[8]
        false_action = words[-1]

        return IfElseNode(left, ">", right, true_action, false_action)

    # IF

    if sentence.startswith("if"):

        if "greater" in words:

            left = words[1]
            right = words[5]
            action = words[-1]

            return IfNode(left, ">", right, action)

        elif "less" in words:

            left = words[1]
            right = words[5]
            action = words[-1]

            return IfNode(left, "<", right, action)

    # ADDITION

    if any(word in sentence for word in ADD_WORDS):

        variables = [w for w in words if len(w) == 1 and w.isalpha()]

        if len(variables) >= 2:
            return ArithmeticNode("+", variables[0], variables[1])

    # SUBTRACTION

    if any(word in sentence for word in SUB_WORDS):

        variables = [w for w in words if len(w) == 1 and w.isalpha()]

        if len(variables) >= 2:
            return ArithmeticNode("-", variables[0], variables[1])

    # MULTIPLICATION

    if any(word in sentence for word in MUL_WORDS):

        variables = [w for w in words if len(w) == 1 and w.isalpha()]

        if len(variables) >= 2:
            return ArithmeticNode("*", variables[0], variables[1])

    # DIVISION

    if any(word in sentence for word in DIV_WORDS):

        variables = [w for w in words if len(w) == 1 and w.isalpha()]

        if len(variables) >= 2:
            return ArithmeticNode("/", variables[0], variables[1])

    return None